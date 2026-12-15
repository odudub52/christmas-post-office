(() => {
  'use strict';

  const CONFIG = window.POST_OFFICE_CONFIG || {};
  const CHARACTERS = Array.isArray(window.PUBLIC_CHARACTERS) ? window.PUBLIC_CHARACTERS : [];

  const MODE = CONFIG.MODE === 'live' ? 'live' : 'test';
  const API_BASE_URL = String(CONFIG.API_BASE_URL || '').replace(/\/+$/, '');
  const MAX_REPLY_CHARS = Number(CONFIG.MAX_REPLY_CHARS) || 1000;
  const REQUEST_TIMEOUT_MS = Number(CONFIG.REQUEST_TIMEOUT_MS) || 280000;

  /**
   * 탭 메모리 전용 상태 (localStorage / sessionStorage / 쿠키 / 분석도구 일절 미사용)
   * 새로고침하면 유저 이름·호칭·유저노트·카톡 대화·편지 답장이 완전히 사라집니다.
   */
  const state = {
    activeCharacterId: null,
    vnLineIndex: 0,
    isSubmitting: false,
    isChatSending: false,
    userName: '',
    userCallName: '',
    completedExchanges: Object.create(null),
    drafts: Object.create(null),
    userNotes: Object.create(null),
    chatThreads: Object.create(null), // { [charId]: [{ role, sender, text, time }] }
    pendingRequestIds: Object.create(null),
    pendingChatRequestIds: Object.create(null),
  };

  const el = {
    eventTitle: document.getElementById('eventTitle'),
    eventSubtitle: document.getElementById('eventSubtitle'),
    postmarkText: document.getElementById('postmarkText'),
    modeBanner: document.getElementById('modeBanner'),
    mailboxView: document.getElementById('mailboxView'),
    envelopeList: document.getElementById('envelopeList'),
    letterView: document.getElementById('letterView'),
    backToMailboxBtn: document.getElementById('backToMailboxBtn'),
    vnSceneLabel: document.getElementById('vnSceneLabel'),
    characterExternalLink: document.getElementById('characterExternalLink'),
    characterImage: document.getElementById('characterImage'),
    illustrationFallback: document.getElementById('illustrationFallback'),
    fallbackStampArt: document.getElementById('fallbackStampArt'),
    fallbackCaption: document.getElementById('fallbackCaption'),
    vnNameplate: document.getElementById('vnNameplate'),
    vnRolePill: document.getElementById('vnRolePill'),
    vnDialogueText: document.getElementById('vnDialogueText'),
    vnLineCounter: document.getElementById('vnLineCounter'),
    vnPrevLineBtn: document.getElementById('vnPrevLineBtn'),
    vnNextLineBtn: document.getElementById('vnNextLineBtn'),
    // 카톡 형식 채팅 요소
    chatTargetName: document.getElementById('chatTargetName'),
    chatThread: document.getElementById('chatThread'),
    chatForm: document.getElementById('chatForm'),
    chatUserNameInput: document.getElementById('chatUserNameInput'),
    chatMessageInput: document.getElementById('chatMessageInput'),
    chatSendBtn: document.getElementById('chatSendBtn'),
    chatStatusBox: document.getElementById('chatStatusBox'),
    // 첫 편지 & 답장 요소
    firstLetterSheet: document.getElementById('firstLetterSheet'),
    letterDate: document.getElementById('letterDate'),
    letterCharacterName: document.getElementById('letterCharacterName'),
    letterCharacterRole: document.getElementById('letterCharacterRole'),
    letterDividerSeal: document.getElementById('letterDividerSeal'),
    firstLetterBody: document.getElementById('firstLetterBody'),
    letterSign: document.getElementById('letterSign'),
    replyComposerCard: document.getElementById('replyComposerCard'),
    replyTargetName: document.getElementById('replyTargetName'),
    replyForm: document.getElementById('replyForm'),
    letterUserNameInput: document.getElementById('letterUserNameInput'),
    letterCallNameInput: document.getElementById('letterCallNameInput'),
    userNoteTextarea: document.getElementById('userNoteTextarea'),
    userNoteCounter: document.getElementById('userNoteCounter'),
    replyTextarea: document.getElementById('replyTextarea'),
    replyCounter: document.getElementById('replyCounter'),
    sendReplyBtn: document.getElementById('sendReplyBtn'),
    replyStatusBox: document.getElementById('replyStatusBox'),
    exchangeCompleteArea: document.getElementById('exchangeCompleteArea'),
    sentUserReplyText: document.getElementById('sentUserReplyText'),
    sentUserNoteBadge: document.getElementById('sentUserNoteBadge'),
    aiReplyFromLabel: document.getElementById('aiReplyFromLabel'),
    aiReplyLengthTag: document.getElementById('aiReplyLengthTag'),
    aiReplyBadge: document.getElementById('aiReplyBadge'),
    aiReplyBody: document.getElementById('aiReplyBody'),
    returnAfterReplyBtn: document.getElementById('returnAfterReplyBtn'),
  };

  function generateRequestId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    const bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function formatNowTime() {
    const d = new Date();
    const h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const period = h < 12 ? '오전' : '오후';
    const hour12 = h % 12 || 12;
    return `${period} ${hour12}:${m}`;
  }

  function createStampSvg(variant, size) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.7');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(svgNS, 'path');
    if (variant === 'snowflake') {
      path.setAttribute(
        'd',
        'M12 2v20M4.9 6l14.2 12M19.1 6L4.9 18M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5'
      );
    } else if (variant === 'holly') {
      path.setAttribute(
        'd',
        'M12 12c-2-4-6-5-9-3 1 3 3 6 7 6M12 12c2-4 6-5 9-3-1 3-3 6-7 6M12 13v6'
      );
    } else if (variant === 'wine') {
      path.setAttribute('d', 'M3 7h18v10H3zM3 7l9 6 9-6');
    } else {
      path.setAttribute('d', 'M12 3l-5 7h3l-4 6h12l-4-6h3l-5-7zM12 16v5');
    }
    svg.appendChild(path);
    return svg;
  }

  function createPostmarkWavesSvg() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 36 12');
    svg.setAttribute('class', 'postmark-waves');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.2');
    svg.setAttribute('aria-hidden', 'true');

    [2.5, 6, 9.5].forEach((y) => {
      const p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', `M1 ${y} Q 6 ${y - 2}, 11 ${y} T 21 ${y} T 35 ${y}`);
      svg.appendChild(p);
    });
    return svg;
  }

  function normalizeLineBreaks(rawText) {
    return String(rawText || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/\r\n/g, '\n');
  }

  function renderRichLetterInto(container, rawText, { compact = false } = {}) {
    container.textContent = '';
    const normalized = normalizeLineBreaks(rawText);
    const blocks = normalized.split(/\n\s*\n/);

    blocks.forEach((block) => {
      const trimmedBlock = block.trim();
      if (!trimmedBlock) return;

      const lines = trimmedBlock
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      let i = 0;
      while (i < lines.length) {
        const line = lines[i];
        const nextLine = lines[i + 1];

        if (line.startsWith('「') && nextLine && nextLine.startsWith('(')) {
          const wrap = document.createElement('div');
          wrap.className = compact ? 'bilingual-inline' : 'bilingual-block';

          const orig = document.createElement('span');
          orig.className = 'bilingual-original';
          orig.textContent = line;

          const ko = document.createElement('span');
          ko.className = 'bilingual-ko';
          ko.textContent = nextLine;

          wrap.appendChild(orig);
          if (compact) wrap.appendChild(document.createElement('br'));
          wrap.appendChild(ko);
          container.appendChild(wrap);
          i += 2;
        } else {
          const p = document.createElement('p');
          p.textContent = line;
          if (compact) p.style.margin = '0';
          container.appendChild(p);
          i += 1;
        }
      }
    });
  }

  function setBoxStatus(boxEl, type, message) {
    if (!boxEl) return;
    if (!message) {
      boxEl.hidden = true;
      boxEl.textContent = '';
      boxEl.className = 'status-box';
      return;
    }
    boxEl.hidden = false;
    boxEl.textContent = message;
    boxEl.className = `status-box ${type === 'loading' ? 'is-loading' : 'is-error'}`;
  }

  function updateCounters() {
    const noteLen = el.userNoteTextarea.value.length;
    el.userNoteCounter.textContent = `${noteLen.toLocaleString('ko-KR')}자 (제한 없음)`;

    const replyLen = el.replyTextarea.value.length;
    el.replyCounter.textContent = `${replyLen} / ${MAX_REPLY_CHARS}자`;
    if (replyLen > MAX_REPLY_CHARS) {
      el.replyCounter.classList.add('over-limit');
    } else {
      el.replyCounter.classList.remove('over-limit');
    }
  }

  function syncUserNameInputs(value) {
    state.userName = value;
    if (el.chatUserNameInput && el.chatUserNameInput.value !== value) {
      el.chatUserNameInput.value = value;
    }
    if (el.letterUserNameInput && el.letterUserNameInput.value !== value) {
      el.letterUserNameInput.value = value;
    }
  }

  function renderMailbox() {
    el.envelopeList.textContent = '';

    CHARACTERS.forEach((char, idx) => {
      const itemWrap = document.createElement('div');
      itemWrap.setAttribute('role', 'listitem');
      itemWrap.className = idx === 0 ? 'envelope-item is-featured' : 'envelope-item';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'envelope-card';
      btn.setAttribute('aria-label', `${char.name}의 크리스마스 편지 봉투 열기`);
      btn.addEventListener('click', () => openEnvelope(char.id));

      const flap = document.createElement('div');
      flap.className = 'envelope-flap';

      const postmark = document.createElement('span');
      postmark.className = 'postmark-mini';
      const idxSpan = document.createElement('span');
      idxSpan.className = 'envelope-index';
      idxSpan.textContent = String(idx + 1).padStart(2, '0');
      postmark.appendChild(idxSpan);
      if (char.stampCode) {
        postmark.appendChild(createPostmarkWavesSvg());
        const codeSpan = document.createElement('span');
        codeSpan.textContent = char.stampCode;
        postmark.appendChild(codeSpan);
      }

      const stamp = document.createElement('span');
      stamp.className = `stamp-box variant-${char.stampVariant || 'pine'}`;
      const stampSvg = createStampSvg(char.stampVariant || 'pine', 15);
      stampSvg.classList.add('stamp-icon');
      stamp.appendChild(stampSvg);
      const stampText = document.createElement('span');
      stampText.textContent = char.stampLabel || '크리스마스 우표';
      stamp.appendChild(stampText);

      flap.appendChild(postmark);
      flap.appendChild(stamp);

      const body = document.createElement('div');
      body.className = 'envelope-body';

      const left = document.createElement('div');
      const fromLabel = document.createElement('p');
      fromLabel.className = 'envelope-from-label';
      fromLabel.textContent = '보낸 이';

      const nameHeading = document.createElement('h3');
      nameHeading.className = 'envelope-name';
      nameHeading.textContent = char.name;

      if (char.englishOrHanzi) {
        const sub = document.createElement('span');
        sub.className = 'envelope-subname';
        sub.textContent = char.englishOrHanzi;
        nameHeading.appendChild(sub);
      }

      if (state.completedExchanges[char.id]) {
        const doneChip = document.createElement('span');
        doneChip.className = 'replied-chip';
        doneChip.textContent = '답장 완료';
        nameHeading.appendChild(doneChip);
      }

      const roleP = document.createElement('p');
      roleP.className = 'envelope-role';
      roleP.textContent = char.role || '';

      const noteP = document.createElement('p');
      noteP.className = 'envelope-note';
      noteP.textContent = char.envelopeNote || '크리스마스 편지가 도착했어요.';

      left.appendChild(fromLabel);
      left.appendChild(nameHeading);
      left.appendChild(roleP);
      left.appendChild(noteP);

      const right = document.createElement('div');
      right.className = 'envelope-right';

      const seal = document.createElement('div');
      seal.className = `wax-seal seal-${char.sealVariant || 'wine'}`;
      seal.setAttribute('aria-hidden', 'true');
      seal.textContent = char.sealInitial || char.name.slice(0, 1);

      const cta = document.createElement('span');
      cta.className = 'envelope-open-cta';
      cta.textContent = '봉투 열기';

      right.appendChild(seal);
      right.appendChild(cta);

      body.appendChild(left);
      body.appendChild(right);

      btn.appendChild(flap);
      btn.appendChild(body);
      itemWrap.appendChild(btn);
      el.envelopeList.appendChild(itemWrap);
    });
  }

  function showStandingSprite(char) {
    el.fallbackStampArt.textContent = '';
    el.fallbackStampArt.appendChild(createStampSvg(char.stampVariant || 'pine', 30));
    el.fallbackCaption.textContent = char.englishOrHanzi ? `${char.name} · ${char.englishOrHanzi}` : char.name;

    const showFallback = () => {
      el.characterImage.hidden = true;
      el.illustrationFallback.hidden = false;
    };

    if (!char.imagePath) {
      showFallback();
      return;
    }

    el.characterImage.onload = () => {
      el.characterImage.hidden = false;
      el.illustrationFallback.hidden = true;
    };
    el.characterImage.onerror = showFallback;
    el.characterImage.alt = char.imageAlt || `${char.name} 스탠딩 일러스트`;
    el.characterImage.src = char.imagePath;
  }

  function renderVnDialogue(char) {
    const lines =
      Array.isArray(char.vnOpeningLines) && char.vnOpeningLines.length > 0
        ? char.vnOpeningLines
        : [`${char.name}의 크리스마스 편지가 도착해 있습니다.`];

    const idx = Math.max(0, Math.min(state.vnLineIndex, lines.length - 1));
    state.vnLineIndex = idx;

    el.vnNameplate.textContent = char.name;
    el.vnRolePill.textContent = char.role || '';
    renderRichLetterInto(el.vnDialogueText, lines[idx], { compact: true });

    el.vnLineCounter.textContent = `${idx + 1} / ${lines.length}`;
    el.vnPrevLineBtn.disabled = idx === 0;
    const isLast = idx >= lines.length - 1;
    el.vnNextLineBtn.disabled = false;
    el.vnNextLineBtn.textContent = isLast ? '아래에서 답장 쓰기 ↓' : '다음';
  }

  function renderChatThread(char) {
    el.chatTargetName.textContent = char.name;
    el.chatThread.textContent = '';

    const messages = state.chatThreads[char.id] || [];
    if (messages.length === 0) {
      const guide = document.createElement('p');
      guide.className = 'chat-empty-guide';
      guide.textContent = `${char.name}에게 짧은 인사를 보내면 카톡처럼 답장이 와요.`;
      el.chatThread.appendChild(guide);
      return;
    }

    messages.forEach((msg) => {
      const row = document.createElement('div');
      row.className = `chat-row ${msg.role === 'user' ? 'is-user' : 'is-assistant'}`;

      const sender = document.createElement('span');
      sender.className = 'chat-sender';
      sender.textContent = msg.sender;

      const bubbleLine = document.createElement('div');
      bubbleLine.className = 'chat-bubble-line';

      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble';
      if (msg.role === 'assistant') {
        renderRichLetterInto(bubble, msg.text, { compact: true });
      } else {
        bubble.textContent = msg.text;
      }

      const time = document.createElement('span');
      time.className = 'chat-time';
      time.textContent = msg.time;

      bubbleLine.appendChild(bubble);
      bubbleLine.appendChild(time);

      row.appendChild(sender);
      row.appendChild(bubbleLine);
      el.chatThread.appendChild(row);
    });

    el.chatThread.scrollTop = el.chatThread.scrollHeight;
  }

  function renderReplyArea(char) {
    const completed = state.completedExchanges[char.id];

    if (completed) {
      el.replyComposerCard.hidden = true;
      el.exchangeCompleteArea.hidden = false;
      el.sentUserReplyText.textContent = completed.userReply;
      if (completed.usedNoteLength > 0) {
        el.sentUserNoteBadge.hidden = false;
        el.sentUserNoteBadge.textContent = `유저노트(장기기억 ${completed.usedNoteLength.toLocaleString('ko-KR')}자)를 함께 전달했어요.`;
      } else {
        el.sentUserNoteBadge.hidden = true;
      }

      el.aiReplyFromLabel.textContent = `${char.name}에게서 도착한 답장`;
      el.aiReplyLengthTag.textContent = `약 ${completed.aiReply.length.toLocaleString('ko-KR')}자`;
      el.aiReplyBadge.hidden = !completed.isSample;
      renderRichLetterInto(el.aiReplyBody, completed.aiReply);
      return;
    }

    el.replyComposerCard.hidden = false;
    el.exchangeCompleteArea.hidden = true;
    el.replyTargetName.textContent = char.name;
    el.letterUserNameInput.value = state.userName;
    el.letterCallNameInput.value = state.userCallName;
    el.userNoteTextarea.value = state.userNotes[char.id] || '';
    el.replyTextarea.value = state.drafts[char.id] || '';
    el.letterUserNameInput.disabled = false;
    el.letterCallNameInput.disabled = false;
    el.userNoteTextarea.disabled = false;
    el.replyTextarea.disabled = false;
    el.sendReplyBtn.disabled = false;
    el.sendReplyBtn.textContent = '답장 보내기';
    setBoxStatus(el.replyStatusBox, null, '');
    updateCounters();
  }

  function openEnvelope(characterId) {
    const char = CHARACTERS.find((c) => c.id === characterId);
    if (!char) return;

    state.activeCharacterId = char.id;
    state.vnLineIndex = 0;

    if (el.vnSceneLabel) el.vnSceneLabel.textContent = char.sceneLabel || '크리스마스 우체국';
    if (el.letterDate) el.letterDate.textContent = char.letterDate || '12월의 크리스마스 우체국';
    if (el.letterCharacterName) {
      el.letterCharacterName.textContent = char.englishOrHanzi
        ? `${char.name} (${char.englishOrHanzi})`
        : char.name;
    }
    if (el.letterCharacterRole) el.letterCharacterRole.textContent = char.role || '';
    if (el.letterDividerSeal) el.letterDividerSeal.textContent = char.sealInitial || char.name.slice(0, 1);
    if (el.letterSign) el.letterSign.textContent = char.letterSign || `${char.name} 드림`;

    if (char.linkUrl && /^https?:\/\//i.test(char.linkUrl)) {
      el.characterExternalLink.href = char.linkUrl;
      el.characterExternalLink.textContent = char.linkLabel || '캐릭터 소개 보기';
      el.characterExternalLink.hidden = false;
    } else {
      el.characterExternalLink.hidden = true;
      el.characterExternalLink.removeAttribute('href');
    }

    showStandingSprite(char);
    renderVnDialogue(char);

    el.chatUserNameInput.value = state.userName;
    el.chatMessageInput.value = '';
    setBoxStatus(el.chatStatusBox, null, '');
    renderChatThread(char);

    const hasFirstLetter = Boolean(char.firstLetter && char.firstLetter.trim());
    el.firstLetterSheet.hidden = !hasFirstLetter;
    if (hasFirstLetter) {
      renderRichLetterInto(el.firstLetterBody, char.firstLetter);
    } else {
      el.firstLetterBody.textContent = '';
    }

    renderReplyArea(char);

    el.mailboxView.hidden = true;
    el.letterView.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    el.backToMailboxBtn.focus();
  }

  function closeEnvelope() {
    if (state.isSubmitting || state.isChatSending) return;
    state.activeCharacterId = null;
    el.letterView.hidden = true;
    el.mailboxView.hidden = false;
    renderMailbox();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function lockLetterForm(locked) {
    state.isSubmitting = locked;
    el.letterUserNameInput.disabled = locked;
    el.letterCallNameInput.disabled = locked;
    el.userNoteTextarea.disabled = locked;
    el.replyTextarea.disabled = locked;
    el.sendReplyBtn.disabled = locked;
    el.backToMailboxBtn.disabled = locked || state.isChatSending;
    el.sendReplyBtn.textContent = locked ? '답장을 쓰는 중...' : '답장 보내기';
  }

  function lockChatForm(locked) {
    state.isChatSending = locked;
    el.chatUserNameInput.disabled = locked;
    el.chatMessageInput.disabled = locked;
    el.chatSendBtn.disabled = locked;
    el.backToMailboxBtn.disabled = locked || state.isSubmitting;
    el.chatSendBtn.textContent = locked ? '입력 중...' : '전송';
  }

  async function requestReplyFromServer(payload) {
    if (!API_BASE_URL) {
      throw new Error(
        '아직 백엔드 서버 주소가 연결되지 않았어요. config.js에 Cloud Run 주소를 입력했는지 확인해 주세요.'
      );
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${API_BASE_URL}/api/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        const serverMessage =
          data && typeof data.message === 'string' && data.message.trim()
            ? data.message.trim()
            : '답장을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';

        const err = new Error(serverMessage);
        err.code = data && data.code ? data.code : 'SERVER_ERROR';
        throw err;
      }

      if (!data || typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('답장 형식을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.');
      }

      return data.reply.trim();
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error(
          '응답 시간이 조금 길어지고 있어요. 작성하신 글은 그대로 두었으니 잠시 후 다시 시도해 주세요.'
        );
      }
      if (err instanceof TypeError) {
        throw new Error('우체국 서버에 연결하지 못했어요. 인터넷 연결을 확인한 뒤 다시 보내 보세요.');
      }
      throw err;
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function handleChatSubmit(event) {
    event.preventDefault();
    if (state.isChatSending) return;

    const char = CHARACTERS.find((c) => c.id === state.activeCharacterId);
    if (!char) return;

    const text = el.chatMessageInput.value.trim();
    if (!text) {
      setBoxStatus(el.chatStatusBox, 'error', '보낼 메시지를 입력해 주세요.');
      el.chatMessageInput.focus();
      return;
    }

    const currentUserName = el.chatUserNameInput.value.trim();
    syncUserNameInputs(currentUserName);

    if (!state.pendingChatRequestIds[char.id]) {
      state.pendingChatRequestIds[char.id] = generateRequestId();
    }
    const requestId = state.pendingChatRequestIds[char.id];

    const existing = state.chatThreads[char.id] || [];
    const historyForApi = existing.slice(-8).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      text: m.text,
    }));

    lockChatForm(true);
    setBoxStatus(el.chatStatusBox, 'loading', `${char.name}가 답장을 입력 중이에요...`);

    try {
      let aiText = '';
      if (MODE === 'test') {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
        aiText = char.testModeSampleReply || '테스트 모드 예시 채팅 답장이에요.';
      } else {
        aiText = await requestReplyFromServer({
          characterId: char.id,
          mode: 'chat',
          userReply: text,
          userNote: (state.userNotes[char.id] || el.userNoteTextarea.value || '').trim(),
          userName: state.userName,
          userCallName: state.userCallName,
          chatHistory: historyForApi,
          requestId,
        });
      }

      const nowTime = formatNowTime();
      const updated = [
        ...existing,
        {
          role: 'user',
          sender: state.userName || '나',
          text,
          time: nowTime,
        },
        {
          role: 'assistant',
          sender: char.name,
          text: aiText,
          time: formatNowTime(),
        },
      ];
      state.chatThreads[char.id] = updated;
      delete state.pendingChatRequestIds[char.id];

      el.chatMessageInput.value = '';
      setBoxStatus(el.chatStatusBox, null, '');
      renderChatThread(char);
    } catch (err) {
      if (err && err.code === 'DUPLICATE_REQUEST') {
        delete state.pendingChatRequestIds[char.id];
      }
      setBoxStatus(
        el.chatStatusBox,
        'error',
        (err && err.message) || '메시지를 보내지 못했어요. 작성한 글은 그대로 있으니 잠시 후 다시 눌러 주세요.'
      );
    } finally {
      lockChatForm(false);
      el.chatMessageInput.focus();
    }
  }

  async function handleReplySubmit(event) {
    event.preventDefault();
    if (state.isSubmitting) return;

    const char = CHARACTERS.find((c) => c.id === state.activeCharacterId);
    if (!char) return;

    const trimmedReply = el.replyTextarea.value.trim();
    const rawUserNote = el.userNoteTextarea.value.trim();
    const currentUserName = el.letterUserNameInput.value.trim();
    const currentCallName = el.letterCallNameInput.value.trim();

    syncUserNameInputs(currentUserName);
    state.userCallName = currentCallName;

    if (!trimmedReply) {
      setBoxStatus(el.replyStatusBox, 'error', '전할 답장을 한 글자 이상 적어 주세요.');
      el.replyTextarea.focus();
      return;
    }

    if (trimmedReply.length > MAX_REPLY_CHARS) {
      setBoxStatus(
        el.replyStatusBox,
        'error',
        `답장은 최대 ${MAX_REPLY_CHARS}자까지 보낼 수 있어요. 조금만 줄여서 다시 보내 주세요.`
      );
      el.replyTextarea.focus();
      return;
    }

    if (!state.pendingRequestIds[char.id]) {
      state.pendingRequestIds[char.id] = generateRequestId();
    }
    const requestId = state.pendingRequestIds[char.id];

    lockLetterForm(true);
    setBoxStatus(
      el.replyStatusBox,
      'loading',
      `${char.name}가 기억을 되짚으며 크리스마스 답장을 쓰는 중이에요... (1~2분 정도 걸릴 수 있어요)`
    );

    try {
      let aiReplyText = '';
      let isSample = false;

      if (MODE === 'test') {
        await new Promise((resolve) => window.setTimeout(resolve, 650));
        aiReplyText =
          char.testModeSampleReply ||
          '테스트 모드 예시 답장입니다. 운영 모드에서는 유저노트와 답장을 반영한 편지가 도착합니다.';
        isSample = true;
      } else {
        aiReplyText = await requestReplyFromServer({
          characterId: char.id,
          mode: 'letter',
          userReply: trimmedReply,
          userNote: rawUserNote,
          userName: state.userName,
          userCallName: state.userCallName,
          requestId,
        });
      }

      state.completedExchanges[char.id] = {
        userReply: trimmedReply,
        usedNoteLength: rawUserNote.length,
        aiReply: aiReplyText,
        isSample,
      };
      delete state.drafts[char.id];
      delete state.userNotes[char.id];
      delete state.pendingRequestIds[char.id];

      setBoxStatus(el.replyStatusBox, null, '');
      renderReplyArea(char);
      el.exchangeCompleteArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      if (err && err.code === 'DUPLICATE_REQUEST') {
        delete state.pendingRequestIds[char.id];
      }
      setBoxStatus(
        el.replyStatusBox,
        'error',
        (err && err.message) || '답장을 보내지 못했어요. 작성한 글과 유저노트는 그대로 있으니 잠시 후 다시 시도해 주세요.'
      );
    } finally {
      lockLetterForm(false);
    }
  }

  function init() {
    el.eventTitle.textContent = CONFIG.EVENT_TITLE || '크리스마스 우체국';
    el.eventSubtitle.textContent = CONFIG.EVENT_SUBTITLE || '겨울밤 우편함에 도착한 일곱 통의 편지';
    el.postmarkText.textContent = CONFIG.POSTMARK_TEXT || '12월 25일 특별 소인';
    el.modeBanner.hidden = MODE !== 'test';

    el.chatUserNameInput.addEventListener('input', () => {
      syncUserNameInputs(el.chatUserNameInput.value);
    });

    el.letterUserNameInput.addEventListener('input', () => {
      syncUserNameInputs(el.letterUserNameInput.value);
    });

    el.letterCallNameInput.addEventListener('input', () => {
      state.userCallName = el.letterCallNameInput.value;
    });

    el.chatMessageInput.addEventListener('input', () => {
      if (state.activeCharacterId) {
        delete state.pendingChatRequestIds[state.activeCharacterId];
      }
    });

    el.userNoteTextarea.addEventListener('input', () => {
      updateCounters();
      if (state.activeCharacterId) {
        state.userNotes[state.activeCharacterId] = el.userNoteTextarea.value;
        delete state.pendingRequestIds[state.activeCharacterId];
      }
    });

    el.replyTextarea.addEventListener('input', () => {
      updateCounters();
      if (state.activeCharacterId) {
        state.drafts[state.activeCharacterId] = el.replyTextarea.value;
        delete state.pendingRequestIds[state.activeCharacterId];
      }
    });

    el.vnPrevLineBtn.addEventListener('click', () => {
      const char = CHARACTERS.find((c) => c.id === state.activeCharacterId);
      if (!char || state.vnLineIndex <= 0) return;
      state.vnLineIndex -= 1;
      renderVnDialogue(char);
    });

    el.vnNextLineBtn.addEventListener('click', () => {
      const char = CHARACTERS.find((c) => c.id === state.activeCharacterId);
      if (!char) return;
      const maxIdx = (char.vnOpeningLines?.length || 1) - 1;
      if (state.vnLineIndex < maxIdx) {
        state.vnLineIndex += 1;
        renderVnDialogue(char);
      } else {
        const target = el.replyComposerCard.hidden ? el.exchangeCompleteArea : el.replyComposerCard;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    el.chatForm.addEventListener('submit', handleChatSubmit);
    el.replyForm.addEventListener('submit', handleReplySubmit);
    el.backToMailboxBtn.addEventListener('click', closeEnvelope);
    el.returnAfterReplyBtn.addEventListener('click', closeEnvelope);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.activeCharacterId && !state.isSubmitting && !state.isChatSending) {
        closeEnvelope();
      }
    });

    renderMailbox();
  }

  init();
})();
