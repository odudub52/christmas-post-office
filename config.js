/**
 * [프런트엔드 설정 파일 — 여기 한 곳만 수정하면 됩니다]
 *
 * 1) 처음 내 컴퓨터나 GitHub Pages에서 화면만 확인할 때:
 *    MODE를 'test'로 두세요. 실제 AI 호출과 요금이 전혀 발생하지 않습니다.
 *
 * 2) Google Cloud Run 백엔드 배포를 마치고 실제 Gemini 4 Carbon 답장을 연결할 때:
 *    - MODE를 'live'로 바꾸세요.
 *    - API_BASE_URL에 Cloud Run 배포 완료 후 받은 실제 주소(https://...run.app)를 넣으세요.
 */
window.POST_OFFICE_CONFIG = {
  // 'test' (예시 답장, 요금 0원) 또는 'live' (실제 Cloud Run + Vertex AI 호출)
  MODE: 'live',

  // 운영 모드에서 사용할 Cloud Run 백엔드 주소 (끝에 슬래시 / 없이 입력)
  API_BASE_URL: 'https://christmas-post-office-api-949724653881.asia-northeast3.run.app',

  // 화면에 표시되는 이벤트 이름과 안내 문구
  EVENT_TITLE: '크리스마스 우체국',
  EVENT_SUBTITLE: '겨울밤 우편함에 도착한 일곱 통의 편지',
  POSTMARK_TEXT: '12월 25일 특별 소인',

  // 유저 답장 입력 글자 수 상한 (유저노트/장기기억 칸은 글자 수 제한 없음!)
  MAX_REPLY_CHARS: 1000,

  // 카본(추론 HIGH) + 5,000자 이상 장문 편지 생성을 고려한 대기 시간(밀리초: 280초)
  REQUEST_TIMEOUT_MS: 280000,
};
