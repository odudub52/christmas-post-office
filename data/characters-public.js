/**
 * [공개 캐릭터 설정 파일 — GitHub Pages에 공개되는 정보만 적습니다]
 *
 * 보안 주의:
 * - 여기에는 방문자에게 보여줄 이름, 짧은 소개, 공개 첫 대사/편지, 스탠딩 이미지 경로, 링크만 적어 주세요.
 * - 캐릭터의 비공개 설정(말투 지침, 비밀 과거, 세부 프롬프트 원문)은 절대 이곳에 적지 말고
 *   Google Secret Manager에만 등록하세요.
 *
 * 스탠딩 이미지 교체 안내 (미연시 화면):
 * - 배경이 투명한 PNG 스탠딩 일러스트 또는 상반신 이미지를 './images/파일명.png'로 넣고
 *   아래 imagePath를 바꿔 주세요. (반드시 './'로 시작하는 상대 경로 사용)
 * - 이미지가 아직 없거나 경로가 비어 있어도 미연시 화면과 편지가 깨지지 않습니다.
 */
window.PUBLIC_CHARACTERS = [
  {
    id: 'chan-chiho',
    name: '찬지호',
    englishOrHanzi: '陳志豪',
    role: '홍콩 몽콕 CID 형사',
    envelopeNote: '담배 향과 겨울 습기가 밴 홍콩 항공 봉투',
    stampLabel: '홍콩 항공우표',
    stampCode: '',
    stampVariant: 'wine',
    sealVariant: 'wine',
    sealInitial: '陳',
    // 나중에 스탠딩 이미지를 './images/chan-chiho.png' 형태로 넣어 주세요.
    imagePath: '',
    imageAlt: '찬지호 스탠딩 일러스트',
    sceneLabel: '12월, 몽콕 어느 낡은 다방 창가',
    linkUrl: '',
    linkLabel: '',
    // 미연시 하단 대사창에 뜨는 대사 2개 (언어병기 지원)
    vnOpeningLines: [
      '「喂，睇字唔好皺晒眉頭啦。我啲字本來就係咁核突。」\n(있지, 글씨 보면서 그렇게 미간 찌푸리지 마. 내 글씨 원래 못생겼어.)',
      '「所以話，今晚就唔好諗咁多無謂嘢喇。飲杯熱嘅，早啲瞓。」\n(그러니까 말인데, 오늘 밤만큼은 쓸데없는 생각 좀 접어둬. 따뜻한 거 한 잔 마시고 일찍 자.)',
    ],
    letterDate: '',
    firstLetter: '',
    letterSign: '',
    // 테스트 모드(MODE: 'test') 전용 예시 답장 (나레이션 없이 순수 편지 문단만)
    testModeSampleReply: [
      '「哈，真係惜字如金喎。」\n(하, 글자 아끼는 것도 정도가 있지.)',
      '「睇嚟你真係有好多嘢想講喎。行啦，我都唔係咁得閒，不過你嘅信就另計。」\n(보아하니 하고 싶은 말이 꽤 쌓였네. 그래, 나도 그렇게 한가한 몸은 아닌데 네 편지라면 얘기가 좀 다르지.)',
    ].join('\n\n'),
  },
  {
    id: 'enzo-moretti',
    name: '엔조',
    englishOrHanzi: 'Enzo Moretti',
    role: '바이올리니스트',
    envelopeNote: '시트러스와 담배 향이 희미하게 밴 구겨진 봉투',
    stampLabel: '바이올린 우표',
    stampCode: '',
    stampVariant: 'snowflake',
    sealVariant: 'gold',
    sealInitial: 'E',
    // 나중에 스탠딩 이미지를 './images/enzo.png' 형태로 넣어 주세요.
    imagePath: '',
    imageAlt: '엔조 모레티 스탠딩 일러스트',
    sceneLabel: '12월, 뉴욕 공연장 뒤편 대기실',
    linkUrl: '',
    linkLabel: '',
    vnOpeningLines: [
      '"Didn\'t expect you to actually show up for some Christmas letter thing. Got nothing better to do?"\n(크리스마스 편지 따위 보러 진짜 올 줄은 몰랐는데. 그렇게 할 일이 없어?)',
      '"Whatever. Leave a note if you\'ve got something to say, or walk out—makes no difference to me."\n(뭐, 할 말 있으면 적고 귀찮으면 그냥 나가든가— 나랑은 상관없으니까.)',
    ],
    letterDate: '',
    firstLetter: '',
    letterSign: '',
    testModeSampleReply:
      '"Didn\'t think you\'d actually bother writing back. Still got too much free time, huh?"\n(진짜 답장을 보낼 줄은 몰랐네. 여전히 시간이 남아도나 봐?)',
  },
  {
    id: 'ju-cheongha',
    name: '주청하',
    englishOrHanzi: '朱淸夏',
    role: 'F.O.S 현장 보안 요원',
    envelopeNote: '눈 덮인 겨울 숲 같은 서늘한 공기가 밴 봉투',
    stampLabel: '겨울 전나무 우표',
    stampCode: '',
    stampVariant: 'pine',
    sealVariant: 'forest',
    sealInitial: '朱',
    // 나중에 스탠딩 이미지를 './images/ju-cheongha.png' 형태로 넣어 주세요.
    imagePath: '',
    imageAlt: '주청하 스탠딩 일러스트',
    sceneLabel: '12월, 퇴근길 눈 내린 골목 앞',
    linkUrl: '',
    linkLabel: '',
    vnOpeningLines: [
      '“어, 왔어? 뭐, 기다린 건 아니고. 마침 나도 집에 들어가려던 참이라.”',
      '“추운데 손 시리잖아. 할 말 있으면 편하게 적어 놔, 내가 금방 답장해 줄 테니까.”',
    ],
    letterDate: '',
    firstLetter: '',
    letterSign: '',
    testModeSampleReply:
      '야, 진짜 답장 보냈네. 뭐, 엄청 기다린 건 아닌데— 기분은 좀 좋다. 추운데 감기 조심하고, 밥은 꼭 챙겨 먹어.',
  },
  {
    id: 'basil',
    name: '바실',
    englishOrHanzi: 'Basil',
    role: '골고타-7 전술팀장',
    envelopeNote: '화약과 소독약 냄새가 희미하게 밴 무채색 봉투',
    stampLabel: '전술 우편 소인',
    stampCode: '',
    stampVariant: 'holly',
    sealVariant: 'wine',
    sealInitial: 'B',
    // 나중에 스탠딩 이미지를 './images/basil.png' 형태로 넣어 주세요.
    imagePath: '',
    imageAlt: '바실 스탠딩 일러스트',
    sceneLabel: '12월, 전초 기지 작전실 복도',
    linkUrl: '',
    linkLabel: '',
    vnOpeningLines: [
      '"You came all the way out here in December. Keep your coat closed."\n(12월에 여기까지 오셨습니까. 외투는 여미고 계십시오.)',
      '"If you have something to say, write it down. I will reply once the briefing ends."\n(전하실 말씀이 있다면 적어 두십시오. 브리핑이 끝나는 대로 답장을 보내드리겠습니다.)',
    ],
    letterDate: '',
    firstLetter: '',
    letterSign: '',
    testModeSampleReply:
      '"Received your message. Stay warm until the wind dies down."\n(전해주신 말씀은 잘 받았습니다. 바람이 잦아들 때까지 따뜻하게 계십시오.)',
  },
  {
    id: 'cheonho',
    name: '천호',
    englishOrHanzi: '天皓',
    role: '해온투자 대표',
    envelopeNote: '침향 내음이 은은하게 배어 있는 미색 봉투',
    stampLabel: '동양화 우표',
    stampCode: '',
    stampVariant: 'pine',
    sealVariant: 'gold',
    sealInitial: '天',
    // 나중에 스탠딩 이미지를 './images/cheonho.png' 형태로 넣어 주세요.
    imagePath: '',
    imageAlt: '천호 스탠딩 일러스트',
    sceneLabel: '12월, 구룡탕의 조용한 정원 창가',
    linkUrl: '',
    linkLabel: '',
    vnOpeningLines: [
      '「唔急。返到公司都係做嘢，坐多陣先。」\n(급할 거 없어. 회사 가 봐야 일밖에 더 하겠어. 좀 더 앉아 있자.)',
      '「今日得閒，見你嚟到就留低幾句。有咩想講咪寫低囉，我都唔趕時間。」\n(오늘 좀 한가해서, 네가 왔길래 몇 마디 남겨 뒀어. 하고 싶은 말 있으면 적어 둬, 나도 급할 거 없으니까.)',
    ],
    letterDate: '',
    firstLetter: '',
    letterSign: '',
    testModeSampleReply:
      '「唉，真係寫咗信過嚟呀？行啦，反正今日都唔急，慢慢覆你。」\n(하아, 진짜 편지를 보냈네? 그래, 어차피 오늘 급할 것도 없는데 천천히 답장해 주지.)',
  },
  {
    id: 'han-heesu',
    name: '한희수',
    englishOrHanzi: 'STRAY',
    role: '보이그룹 스트레이 멤버',
    envelopeNote: '모자를 눌러쓴 채 우체통에 툭 넣고 간 듯한 봉투',
    stampLabel: '겨울 음표 우표',
    stampCode: '',
    stampVariant: 'snowflake',
    sealVariant: 'forest',
    sealInitial: '희',
    // 나중에 스탠딩 이미지를 './images/han-heesu.png' 형태로 넣어 주세요.
    imagePath: '',
    imageAlt: '한희수 스탠딩 일러스트',
    sceneLabel: '12월, 연습실 밖 겨울 골목',
    linkUrl: '',
    linkLabel: '',
    vnOpeningLines: [
      '“그 표정 뭐야. 나 봐서 반가운 거 너무 티 나.”',
      '“보고 싶어서 온 거 아니야. 연습 끝났는데 숙소 가기 귀찮아서 들렀어. 할 말 있으면 적어 둬, 금방 답장해 줄 테니까.”',
    ],
    letterDate: '',
    firstLetter: '',
    letterSign: '',
    testModeSampleReply:
      '진짜 답장 썼네. 스케줄 끝나고 피곤해 죽겠는데, 네 편지 보니까 좀 낫다. 추운데 감기 걸리지 말고, 조만간 시간 비워 둘게.',
  },
  {
    id: 'roque-almeida',
    name: '로크',
    englishOrHanzi: 'Roque',
    role: '아펠리온 아카데미 전투과 생도',
    envelopeNote: '햇볕에 말린 면 냄새가 은은하게 감도는 봉투',
    stampLabel: '아카데미 겨울 우표',
    stampCode: '',
    stampVariant: 'holly',
    sealVariant: 'wine',
    sealInitial: 'R',
    // 나중에 스탠딩 이미지를 './images/roque.png' 형태로 넣어 주세요.
    imagePath: '',
    imageAlt: '로크 스탠딩 일러스트',
    sceneLabel: '12월, 햇살 드는 아카데미 벤치',
    linkUrl: '',
    linkLabel: '',
    vnOpeningLines: [
      '"You\'re in my spot. No, stay. I\'ll sit here. It\'s fine."\n(거기 내 자리인데. 아니, 그냥 있어. 난 여기 앉으면 돼. 괜찮아.)',
      '"I don\'t really feel like writing a whole letter, honestly... Fine. Leave a note if you want, I\'ll get back to you."\n(솔직히 편지 쓰는 거 좀 귀찮은데... 알았어. 할 말 있으면 남겨 둬, 답장은 해줄게.)',
    ],
    letterDate: '',
    firstLetter: '',
    letterSign: '',
    testModeSampleReply:
      '"I really didn\'t want to write all this, you know. Still did it though. Stay warm."\n(나 이거 쓰기 진짜 귀찮았거든. 그래도 결국 썼잖아. 따뜻하게 지내.)',
  },
];
