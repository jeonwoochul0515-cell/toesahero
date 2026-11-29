// 상담·결제 직전 흔한 망설임을 해소하는 우려 해소 섹션 — 홈 줄이기(2026-09-25)로 손배 협박·회사 연락·비용 3가지였다
// 2026-11-29 구글 2단계: 검색어(퇴사대행 서비스·퇴직대행) 질문 2개와 관련 글 링크·고친 날을 더했다. 민법 제660조는 korean-law로 확인.
import { Link } from "react-router-dom";
import { Icon, type IconName } from "./Icon";

type Item = {
  icon: IconName;
  q: string;
  a: string;
  link?: { to: string; label: string };
};

const items: Item[] = [
  {
    icon: "help",
    q: "퇴사대행(퇴직대행) 서비스는 무엇을 해 주나요?",
    a: "회사에 퇴사 의사를 대신 전하고, 그 뒤 회사에서 오는 연락을 대신 받는 서비스입니다. 퇴사히어로는 김창희 변호사가 대리인으로 사무소 명의 통보를 보내고, 밀린 임금·퇴직금·연차수당이 있으면 고르신 절차에 따라 청구까지 이어서 맡습니다.",
    link: { to: "/blog/resignation-agency-legality", label: "퇴사대행 불법 아닌가요? 변호사 퇴사대행의 적법성" },
  },
  {
    icon: "scale",
    q: "회사가 사직서를 안 받아 주면 그만둘 수 없나요?",
    a: "회사의 승인이 없어도 퇴사 의사가 회사에 도달하면 일정 기간이 지나 효력이 생깁니다. 기간을 정하지 않은 고용이면 통고를 받은 날부터 1개월, 월급처럼 기간으로 보수를 정했으면 통고를 받은 당기 후의 한 기간이 지나야 합니다(민법 제660조). 계약 기간을 정한 경우 등은 달라질 수 있어 계약서를 봐야 정확합니다.",
    link: { to: "/blog/employer-refuses-resignation", label: "사장님이 사직서를 안 받아줍니다 — 그래도 퇴사할 수 있나요?" },
  },
  {
    icon: "help",
    q: "통보한 뒤에도 회사가 계속 연락하면 어떡하죠?",
    a: "변호사 명의 통보 이후에는 사무소가 창구가 되며, 회사 측 연락도 사무소를 통한 공식 응대로 전환되는 경우가 많습니다. (사안에 따라 다르며 결과를 보장하지 않습니다.)",
  },
  {
    icon: "scale",
    q: "그만두면 손해배상 청구하겠다고 협박받았어요",
    // 2026-11-29 legal-redteam: "변호사 전속 영역" 단정 대신 근거 있는 범위(민사소송법 제87조 — 소송 대리는 원칙적으로 변호사만)로
    a: "손해배상·위약금 청구가 실제 소송으로 이어지면, 법원 소송 대리는 원칙적으로 변호사만 할 수 있습니다(민사소송법 제87조). 계약서와 사실관계를 변호사가 직접 검토해 대응합니다.",
  },
  {
    icon: "coins",
    q: "비용이 부담돼요, 나중에 더 커지면 어떡하죠",
    a: "상담을 통해 사안 규모에 맞는 패키지를 안내드립니다. 처음부터 변호사가 맡으면 분쟁이 커져도 같은 사무소에서 이어지므로, 중간에 다른 전문가를 새로 찾는 수고가 줄어듭니다.",
  },
];

export function Assurance() {
  return (
    <section id="assurance" style={{ background: "var(--cream)" }}>
      <div className="wrap">
        <div className="reveal" style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 40px" }}>
          <span className="eyebrow">망설이고 계신가요?</span>
          <h2 className="h2">
            이런 걱정 때문에
            <br />
            <span className="mark-hl">문의를 미루고</span> 계신가요?
          </h2>
          <p className="lead" style={{ margin: "0 auto" }}>
            결정하기 전에 부담 갖지 마시고 편하게 먼저 물어보세요.
          </p>
        </div>

        <div className="assure-grid reveal">
          {items.map((it, i) => (
            <div key={i} className="assure-card">
              <div className="assure-icon">
                <Icon name={it.icon} size={22} strokeWidth={2.25} />
              </div>
              <h3 className="assure-q">{it.q}</h3>
              <p className="assure-a">{it.a}</p>
              {it.link && (
                <p className="assure-a" style={{ marginTop: 8 }}>
                  <Link to={it.link.to}>→ {it.link.label}</Link>
                </p>
              )}
            </div>
          ))}
        </div>

        <p className="assure-a reveal" style={{ textAlign: "center", marginTop: 24 }}>
          퇴사 전에 남은 연차가 걱정되면{" "}
          <Link to="/blog/annual-leave-refusal-before-resignation">퇴사 연차 소진 거부, 회사가 막으면 남은 연차는 어떻게 되나요</Link>
          {" · "}더 많은 질문은 <Link to="/faq">자주 묻는 질문</Link>
          <br />
          이 안내 고친 날: 2026년 11월 29일
        </p>
      </div>
    </section>
  );
}
