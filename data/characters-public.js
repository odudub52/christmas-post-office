/**
 * [공개 캐릭터 설정 파일 — GitHub Pages에 공개되는 정보만 적습니다]
 *
 * 주의:
 * - 여기에는 방문자에게 보여줄 이름, 첫 편지, 일러스트 경로, 외부 링크만 적어 주세요.
 * - 캐릭터의 비공개 말투 지침, 관계 설정, 비밀 프롬프트 원문은 절대 이곳에 적지 마세요!
 *   (비공개 설정은 Google Secret Manager에만 등록합니다.)
 *
 * 이미지 경로 안내:
 * - GitHub Pages의 /저장소이름/ 경로에서도 정상 작동하도록 './images/파일명.jpg'처럼
 *   반드시 './'로 시작하는 상대 경로를 사용해 주세요.
 * - 이미지가 아직 없다면 imagePath를 ''로 비워 두셔도 화면이 깨지지 않습니다.
 */
window.PUBLIC_CHARACTERS = [
  {
    id: 'yuha',
    name: '유하',
    role: '겨울 골목의 작은 서점 주인',
    envelopeNote: '시나몬 향이 밴 크림색 봉투',
    stampLabel: '겨울 솔방울 우표',
    stampCode: '1225-A',
    stampVariant: 'pine', // 'pine' | 'snowflake' | 'holly'
    sealVariant: 'wine', // 'wine' | 'gold' | 'forest'
    sealInitial: '유',
    imagePath: './images/sample-yuha.jpg',
    imageAlt: '따뜻한 촛불 옆에서 크리스마스 편지를 쓰고 있는 유하의 일러스트',
    linkUrl: '',
    linkLabel: '',
    firstLetter: [
      '안녕, 눈 내리는 겨울밤에 우체국까지 발걸음해 줘서 고마워.',
      '서점 문을 닫고 난로 옆에 앉으니 문득 올 한 해 동안 네가 얼마나 부지런히 하루하루를 건너왔는지 떠올랐어. 크고 거창한 일이 아니더라도, 지친 저녁에 스스로를 다독이며 버텨낸 날들이 분명 많았겠지.',
      '오늘은 잠시 바쁜 마음을 내려놓고 따뜻한 차 한 잔과 함께 쉬어가길 바라. 괜찮다면 올겨울 네가 가장 기억에 남았던 순간이나, 내년에 슬쩍 바라는 작은 소원을 답장으로 들려줄래?',
    ].join('\n\n'),
    letterDate: '12월의 어느 조용한 밤',
    letterSign: '작은 서점 창가에서, 유하가',
    // 테스트 모드(MODE: 'test')에서만 보여줄 가짜 예시 답장 (운영 모드에서는 사용되지 않음)
    testModeSampleReply:
      '답장 고마워. 네가 적어준 이야기를 천천히 읽고 나니 서점 안이 한층 더 따뜻해진 기분이야. 올겨울 남은 날들도 무리하지 말고 포근하게 보내길 바랄게. 메리 크리스마스.',
  },
  {
    id: 'doyun',
    name: '도윤',
    role: '눈 오는 밤의 야간 우체국 안내인',
    envelopeNote: '빛바랜 금박 인장이 찍힌 편지',
    stampLabel: '첫눈 결정 우표',
    stampCode: '1225-B',
    stampVariant: 'snowflake',
    sealVariant: 'gold',
    sealInitial: '도',
    imagePath: './images/sample-doyun.jpg',
    imageAlt: '황동 등불과 밀랍 봉인 편지를 들고 서 있는 도윤의 일러스트',
    linkUrl: '',
    linkLabel: '',
    firstLetter: [
      '우체국 불빛을 보고 잘 찾아오셨네요. 밖은 꽤 추웠을 텐데 손부터 녹이세요.',
      '매년 12월이 되면 전하지 못한 안부나 혼자 품고 있던 마음들이 이곳 우편함에 차곡차곡 쌓입니다. 그중에서도 오늘 당신 앞으로 도착한 이 편지가 잠시나마 든든한 쉼표가 되었으면 좋겠습니다.',
      '바쁘시다면 이 편지만 읽고 편히 돌아가셔도 괜찮습니다. 혹시 올해를 마무리하며 꼭 건네고 싶은 말이 남아 있다면, 아래에 짧게 남겨 주세요. 우체국 불이 꺼지기 전에 정성껏 답장을 적어 보내드릴게요.',
    ].join('\n\n'),
    letterDate: '겨울 우체국 야간 당직 중에',
    letterSign: '등불을 밝혀 두며, 도윤 드림',
    testModeSampleReply:
      '보내주신 답장 잘 받았습니다. 한 해의 끝자락에서 이렇게 진심을 나눠 주셔서 오히려 제가 큰 힘을 얻었네요. 돌아가시는 길 춥지 않게 옷깃 잘 여미시고, 평온한 크리스마스 보내시길 바랍니다.',
  },
];
