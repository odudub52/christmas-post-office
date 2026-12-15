(() => {
  'use strict';

  const CONFIG = window.POST_OFFICE_CONFIG || {};
  const CHARACTERS = Array.isArray(window.PUBLIC_CHARACTERS) ? window.PUBLIC_CHARACTERS : [];

  const MODE = CONFIG.MODE === 'live' ? 'live' : 'test';
  const API_BASE_URL = String(CONFIG.API_BASE_URL || '').replace(/\/+$/, '');
  const MAX_REPLY_CHARS = Number(CONFIG.MAX_REPLY_CHARS) || 300;
  const REQUEST_TIMEOUT_MS = Number(CONFIG.REQUEST_TIMEOUT_MS) || 25000;

  /**
   * 탭 메모리 전용 상태 (localStorage / sessionStorage / 쿠키 / 분석도구 일절 미사용)
   * 새로고침하면 모든 작성 내용과 주고받은 답장이 완전히 사라집니다.
   */
  const state = {
    activeCharacterId: null,
    isSubmitting: false,
    // 캐릭터별 답장 완료 상태: { [charId]: { userReply, aiReply, isSample } }
    completedExchanges: Object.create(null),
    // 캐릭터별 작성 중인 임시 초안과 중복 방지 requestId
    drafts: Object.create(null),
    pendingRequestIds: Object.create(null),
  };

  // DOM 참조
  const el = {
    eventTitle: document.getElementById('eventTitle'),
    eventSubtitle: document.getElementById('eventSubtitle'),
    postmarkText: document.getElementById('postmarkText'),
    modeBanner: document.getElementById('modeBanner'),
    mailboxView: document.getElementById('mailboxView'),
    envelopeList: document.getElementById('envelopeList'),
    letterView: document.getElementById('letterView'),
    backToMailboxBtn: document.getElementById('backToMailboxBtn'),
    letterStampTag: document.getElementById('letterStampTag'),
    characterImage: document.getElementById('characterImage'),
    illustrationFallback: document.getElementById('illustrationFallback'),
    fallbackStampArt: document.getElementById('fallbackStampArt'),
    fallbackCaption: document.getElementById('fallbackCaption'),
    letterDate: document.getElementById('letterDate'),
    letterCharacterName: document.getElementById('letterCharacterName'),
    letterCharacterRole: document.getElementById('letterCharacterRole'),
    characterExternalLink: document.getElementById('characterExternalLink'),
    letterDividerSeal: document.getElementById('letterDividerSeal'),
    firstLetterBody: document.getElementById('firstLetterBody'),
    letterSign: document.getElementById('letterSign'),
    replyComposerCard: document.getElementById('replyComposerCard'),
    replyTargetName: document.getElementById('replyTargetName'),
    replyForm: document.getElementById('replyForm'),
    replyTextarea: document.getElementById('replyTextarea'),
    replyCounter: document.getElementById('replyCounter'),
    sendReplyBtn: document.getElementById('sendReplyBtn'),
    replyStatusBox: document.getElementById('replyStatusBox'),
    exchangeCompleteArea: document.getElementById('exchangeCompleteArea'),
    sentUserReplyText: document.getElementById('sentUserReplyText'),
    aiReplyFromLabel: document.getElementById('aiReplyFromLabel'),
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
    } else {
      // pine / tree
      path.setAttribute(
        'd',
        'M12 3l-5 7h3l-4 6h12l-4-6h3l-5-7zM12 16v5'
      );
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

  function setStatus(type, message) {
    if (!message) {
      el.replyStatusBox.hidden = true;
      el.replyStatusBox.textContent = '';
      el.replyStatusBox.className = 'status-box';
      return;
    }
    el.replyStatusBox.hidden = false;
    el.replyStatusBox.textContent = message;
    el.replyStatusBox.className = `status-box ${type === 'loading' ? 'is-loading' : 'is-error'}`;
  }

  function updateCounter() {
    const len = el.replyTextarea.value.length;
    el.replyCounter.textContent = `${len} / ${MAX_REPLY_CHARS}자`;
    if (len > MAX_REPLY_CHARS) {
      el.replyCounter.classList.add('over-limit');
    } else {
      el.replyCounter.classList.remove('over-limit');
    }
  }

  function renderMailbox() {
    el.envelopeList.textContent = '';

    if (CHARACTERS.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'section-guide';
      empty.textContent = '아직 도착한 편지가 없어요. data/characters-public.js에 캐릭터를 추가해 주세요.';
      el.envelopeList.appendChild(empty);
      return;
    }

    CHARACTERS.forEach((char) => {
      const itemWrap = document.createElement('div');
      itemWrap.setAttribute('role', 'listitem');

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'envelope-card';
      btn.setAttribute('aria-label', `${char.name}의 크리스마스 편지 봉투 열기`);
      btn.addEventListener('click', () => openEnvelope(char.id));

      // 상단 봉투 덮개 + 소인 + 우표
      const flap = document.createElement('div');
      flap.className = 'envelope-flap';

      const postmark = document.createElement('span');
      postmark.className = 'postmark-mini';
      postmark.appendChild(createPostmarkWavesSvg());
      const codeSpan = document.createElement('span');
      codeSpan.textContent = char.stampCode || '1225';
      postmark.appendChild(codeSpan);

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

      // 하단 봉투 본문
      const body = document.createElement('div');
      body.className = 'envelope-body';

      const left = document.createElement('div');
      const fromLabel = document.createElement('p');
      fromLabel.className = 'envelope-from-label';
      fromLabel.textContent = '보낸 이';

      const nameHeading = document.createElement('h3');
      nameHeading.className = 'envelope-name';
      nameHeading.textContent = char.name;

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

  function showIllustration(char) {
    el.fallbackStampArt.textContent = '';
    el.fallbackStampArt.appendChild(createStampSvg(char.stampVariant || 'pine', 38));
    el.fallbackCaption.textContent = `${char.name}의 크리스마스 엽서`;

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
    el.characterImage.alt = char.imageAlt || `${char.name}의 크리스마스 일러스트`;
    el.characterImage.src = char.imagePath;
  }

  function renderLetterParagraphs(text) {
    el.firstLetterBody.textContent = '';
    const paragraphs = String(text || '').split(/\n\s*\n/);
    paragraphs.forEach((para) => {
      const trimmed = para.trim();
      if (!trimmed) return;
      const p = document.createElement('p');
      p.textContent = trimmed;
      el.firstLetterBody.appendChild(p);
    });
  }

  function renderReplyArea(char) {
    const completed = state.completedExchanges[char.id];

    if (completed) {
      el.replyComposerCard.hidden = true;
      el.exchangeCompleteArea.hidden = false;
      el.sentUserReplyText.textContent = completed.userReply;
      el.aiReplyFromLabel.textContent = `${char.name}에게서 온 답장`;
      el.aiReplyBody.textContent = completed.aiReply;
      el.aiReplyBadge.hidden = !completed.isSample;
      el.aiReplyBadge.textContent = completed.isSample ? '테스트 모드 예시 답장' : '';
      return;
    }

    el.replyComposerCard.hidden = false;
    el.exchangeCompleteArea.hidden = true;
    el.replyTargetName.textContent = char.name;
    el.replyTextarea.value = state.drafts[char.id] || '';
    el.replyTextarea.disabled = false;
    el.sendReplyBtn.disabled = false;
    el.sendReplyBtn.textContent = '답장 보내기';
    setStatus(null, '');
    updateCounter();
  }

  function openEnvelope(characterId) {
    const char = CHARACTERS.find((c) => c.id === characterId);
    if (!char) return;

    state.activeCharacterId = char.id;
    el.letterStampTag.textContent = `${char.stampLabel || '우표'} · ${char.stampCode || '1225'}`;
    el.letterDate.textContent = char.letterDate || '12월의 크리스마스 우체국';
    el.letterCharacterName.textContent = char.name;
    el.letterCharacterRole.textContent = char.role || '';
    el.letterDividerSeal.textContent = char.sealInitial || char.name.slice(0, 1);
    el.letterSign.textContent = char.letterSign || `${char.name} 드림`;

    if (char.linkUrl && /^https?:\/\//i.test(char.linkUrl)) {
      el.characterExternalLink.href = char.linkUrl;
      el.characterExternalLink.textContent = char.linkLabel || '캐릭터 소개 보러 가기';
      el.characterExternalLink.hidden = false;
    } else {
      el.characterExternalLink.hidden = true;
      el.characterExternalLink.removeAttribute('href');
    }

    showIllustration(char);
    renderLetterParagraphs(char.firstLetter);
    renderReplyArea(char);

    el.mailboxView.hidden = true;
    el.letterView.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    el.backToMailboxBtn.focus();
  }

  function closeEnvelope() {
    if (state.isSubmitting) return;
    state.activeCharacterId = null;
    el.letterView.hidden = true;
    el.mailboxView.hidden = false;
    renderMailbox();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function lockForm(locked) {
    state.isSubmitting = locked;
    el.replyTextarea.disabled = locked;
    el.sendReplyBtn.disabled = locked;
    el.backToMailboxBtn.disabled = locked;
    el.sendReplyBtn.textContent = locked ? '답장을 쓰는 중...' : '답장 보내기';
  }

  async function requestReplyFromServer({ characterId, userReply, requestId }) {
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
        // 허용된 최소 필드만 POST 본문으로 전송 (URL/쿼리 문자열 금지)
        body: JSON.stringify({
          characterId,
          userReply,
          requestId,
        }),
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
        throw new Error('응답 시간이 조금 길어지고 있어요. 작성하신 글은 그대로 두었으니 잠시 후 다시 눌러 주세요.');
      }
      if (err instanceof TypeError) {
        throw new Error('우체국 서버에 연결하지 못했어요. 인터넷 연결을 확인한 뒤 다시 보내 보세요.');
      }
      throw err;
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function handleReplySubmit(event) {
    event.preventDefault();
    if (state.isSubmitting) return;

    const char = CHARACTERS.find((c) => c.id === state.activeCharacterId);
    if (!char) return;

    const rawText = el.replyTextarea.value;
    const trimmed = rawText.trim();

    if (!trimmed) {
      setStatus('error', '전할 답장을 한 글자 이상 적어 주세요.');
      el.replyTextarea.focus();
      return;
    }

    if (trimmed.length > MAX_REPLY_CHARS) {
      setStatus('error', `답장은 최대 ${MAX_REPLY_CHARS}자까지 보낼 수 있어요. 조금만 줄여서 다시 보내 주세요.`);
      el.replyTextarea.focus();
      return;
    }

    // 동일 초안 재시도 시 같은 requestId를 유지해 중복 과금을 방지합니다.
    if (!state.pendingRequestIds[char.id]) {
      state.pendingRequestIds[char.id] = generateRequestId();
    }
    const requestId = state.pendingRequestIds[char.id];

    lockForm(true);
    setStatus('loading', `${char.name}가 답장을 쓰는 중이에요... 잠시만 기다려 주세요.`);

    try {
      let aiReplyText = '';
      let isSample = false;

      if (MODE === 'test') {
        // 테스트 모드: 실제 AI 호출 및 요금 없음
        await new Promise((resolve) => window.setTimeout(resolve, 650));
        aiReplyText =
          char.testModeSampleReply ||
          '테스트 모드 예시 답장입니다. 실제 배포 후에는 캐릭터의 말투로 답장이 도착해요.';
        isSample = true;
      } else {
        // 운영 모드: 서버 연결 실패 시 절대 가짜 응답으로 덮지 않음
        aiReplyText = await requestReplyFromServer({
          characterId: char.id,
          userReply: trimmed,
          requestId,
        });
      }

      state.completedExchanges[char.id] = {
        userReply: trimmed,
        aiReply: aiReplyText,
        isSample,
      };
      delete state.drafts[char.id];
      delete state.pendingRequestIds[char.id];

      setStatus(null, '');
      renderReplyArea(char);
      el.exchangeCompleteArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
      // 실패 시 작성 중인 글은 그대로 유지합니다.
      if (err && err.code === 'DUPLICATE_REQUEST') {
        // 이미 서버에 접수된 requestId였다면, 사용자가 의도적으로 다시 보낼 때 새 ID가 발급되도록 초기화
        delete state.pendingRequestIds[char.id];
      }
      setStatus(
        'error',
        (err && err.message) || '답장을 보내지 못했어요. 작성한 글은 그대로 있으니 잠시 후 다시 시도해 주세요.'
      );
    } finally {
      lockForm(false);
    }
  }

  function init() {
    el.eventTitle.textContent = CONFIG.EVENT_TITLE || '크리스마스 우체국';
    el.eventSubtitle.textContent = CONFIG.EVENT_SUBTITLE || '마음이 닿는 겨울의 우편함';
    el.postmarkText.textContent = CONFIG.POSTMARK_TEXT || 'SEOUL · DEC 25';
    el.modeBanner.hidden = MODE !== 'test';

    el.replyTextarea.addEventListener('input', () => {
      updateCounter();
      if (state.activeCharacterId) {
        state.drafts[state.activeCharacterId] = el.replyTextarea.value;
        // 사용자가 글을 수정하면 새 답장 시도로 보고 requestId를 새로 준비
        delete state.pendingRequestIds[state.activeCharacterId];
      }
    });

    el.replyForm.addEventListener('submit', handleReplySubmit);
    el.backToMailboxBtn.addEventListener('click', closeEnvelope);
    el.returnAfterReplyBtn.addEventListener('click', closeEnvelope);

    // Escape 키로 우편함으로 돌아가기 지원 (전송 중 아닐 때)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.activeCharacterId && !state.isSubmitting) {
        closeEnvelope();
      }
    });

    renderMailbox();
  }

  init();
})();
