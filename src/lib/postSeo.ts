// 칼럼별 검색 제목·설명 덮어쓰기 — 본문·글 제목(H1)·주소는 그대로 두고 <title>·meta description만 바꾼다
// 근거: 2026-10-15 네이버 서치어드바이저 점검(노출 40 이상·클릭률 2% 미만 검색어).
// Firestore 글을 직접 고치지 않는 이유: 공유 그림(og)·RSS·챗봇 지식까지 함께 바뀌고, 되돌리기도 코드보다 어렵다.
// 조문은 korean-law(법제처)로 2026-10-15 확인한 것만 쓴다.
//
// 2026-11-29 구글 2단계(6~10위 검색어 → 5위 안): 화면 글(h1·첫 답·본문·작성자·고친 날)까지 덮어쓸 수 있게 넓혔다.
// - 본문은 src/content/posts/<slug>.md 에 두고 여기서 불러온다. 관리자 화면에서 Firestore 글을 고쳐도
//   여기에 덮어쓰기가 있으면 화면에는 이 파일이 보인다 — 그 글을 다시 고칠 때는 이 파일을 고친다.
// - 공유 그림(og)·RSS·챗봇 지식·사이트맵 lastmod는 Firestore 값을 그대로 쓴다.
// - 조문·고시·판례는 korean-law(법제처)와 중앙노동위원회 안내로 2026-11-29 확인한 것만 쓴다.

import freeLaborAttorneySupport from "../content/posts/free-labor-attorney-support.md?raw";
import annualLeaveRefusal from "../content/posts/annual-leave-refusal-before-resignation.md?raw";

export type PostSeoOverride = {
  title?: string;
  description?: string;
  h1?: string;
  excerpt?: string; // 글 맨 위 두괄식 답(lead-box)
  body?: string;
  author?: string;
  updatedAt?: string; // 실제로 고친 날(ISO)
};

// 검토 기록이 없는 글의 작성자 표기(aio 스킬 §9-4). 김창희 변호사가 검토한 뒤에만 “검토 김창희 변호사 · 검토일”로 바꾼다.
const UNREVIEWED_AUTHOR = "자료 정리 법률사무소 청송law";

export const POST_SEO_OVERRIDES: Record<string, PostSeoOverride> = {
  // "육아휴직 복직 거부"(노출 58·클릭률 1.7%), "육아휴직 후 복직 거부"(46·0%), 이 글 90일 노출 111·클릭률 0.9%
  // 남녀고용평등과 일·가정 양립 지원에 관한 법률 제19조 제4항(현행 2026-09-18 시행본, 11-27 시행예정본도 같은 문언)
  "auto-mtqr2edq": {
    title: "육아휴직 복직 거부, 원래 자리로 못 돌아갈 때 확인할 것",
    description:
      "육아휴직을 마치면 회사는 휴직 전과 같은 업무나 같은 수준의 임금을 주는 자리로 복귀시켜야 합니다(남녀고용평등법 제19조 제4항). 복직을 거부당했을 때 모아 둘 자료와 노동청 진정·노동위원회 구제신청 절차를 정리했습니다.",
  },
  // 구글 90일(2026-08-29~11-26): "국선노무사" 9.1위·노출 56, "국선노무사 신청방법" 8.8위·38, "국선 노무사" 10.9위·17
  "free-labor-attorney-support": {
    title: "국선노무사 신청방법과 조건 — 월평균임금 300만 원 미만",
    description:
      "국선노무사는 노동위원회의 ‘권리구제업무 대리인’ 제도를 흔히 부르는 말입니다. 월평균임금 300만 원 미만 근로자가 부당해고 구제신청 등을 할 때 대리인 선임 신청서를 함께 내면 노동위원회가 공인노무사나 변호사를 선임할 수 있습니다. 신청방법·대상 사건·도와주는 범위를 정리했습니다.",
    h1: "국선노무사 신청방법과 조건 — 누가 받을 수 있나요",
    excerpt:
      "국선노무사는 노동위원회의 ‘권리구제업무 대리인’ 제도를 흔히 부르는 말로, 월평균임금이 300만 원 미만인 근로자가 부당해고 구제신청이나 차별시정 신청을 할 때 쓸 수 있습니다. 신청방법은 ‘대리인 선임 신청서’에 임금명세서 같은 증빙을 붙여 구제신청서와 함께 관할 지방노동위원회에 내는 것입니다.",
    body: freeLaborAttorneySupport,
    author: UNREVIEWED_AUTHOR,
    updatedAt: "2026-11-29T00:00:00+09:00",
  },
  // 구글 90일: "퇴사 연차 소진 거부" 6.9위·노출 35, "퇴사 전 연차 소진 거부" 6.0위·5
  "annual-leave-refusal-before-resignation": {
    title: "퇴사 연차 소진 거부 — 남은 연차와 미사용 연차수당 정리",
    description:
      "회사가 퇴사 전 연차 소진을 거부해도 남은 연차가 그냥 사라지지는 않습니다. 회사가 할 수 있는 것은 시기 변경뿐인지(근로기준법 제60조 제5항), 쓰지 못한 연차의 수당은 언제까지 받는지(제36조), 사용촉진·5인 미만 사업장은 어떻게 다른지 정리했습니다.",
    h1: "퇴사 연차 소진 거부, 회사가 막으면 남은 연차는 어떻게 되나요",
    excerpt:
      "회사가 퇴사 연차 소진을 거부해도 남은 연차가 그냥 사라지는 것은 아닙니다. 상시 5명 이상 사업장이라면 쓰지 못하고 퇴직한 연차는 미사용 연차수당으로 청구할 수 있고(대법원 2005. 5. 27. 선고 2003다48549 판결), 수당은 퇴직한 때부터 14일 안에 정산하는 것이 원칙입니다(근로기준법 제36조).",
    body: annualLeaveRefusal,
    author: UNREVIEWED_AUTHOR,
    updatedAt: "2026-11-29T00:00:00+09:00",
  },
};
