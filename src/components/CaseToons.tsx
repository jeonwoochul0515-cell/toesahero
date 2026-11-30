// 홈 ‘사례로 보는 퇴사히어로’ — 의뢰인 사례를 섞어 다시 구성한 웹툰 7편을 골라 보고, 편마다 상담·진단 단추로 잇는 구역(2026-11-30)
// 그림(public/cases/*.webp)에는 글자가 없고, 대사·자막은 이 구성 요소가 HTML 글자로 얹는다(생성 그림 속 한글이 깨지기 쉬워서).
import { useRef, useState } from "react";
import { CASE_TOONS, type Bubble, type CasePanel } from "../content/caseToons";
import { Mascot } from "./Mascot";
import { Icon } from "./Icon";

type Props = { openChat: () => void };

function BubbleView({ b }: { b: Bubble }) {
  return (
    <div className={`ct-bub ct-${b.kind} ct-${b.side}`}>
      {b.who && (
        <span className="ct-who">
          {b.kind === "msg" && <Icon name="chat" size={12} />} {b.who}
        </span>
      )}
      <p>{b.text}</p>
    </div>
  );
}

function PanelView({ p, src }: { p: CasePanel; src: string }) {
  return (
    <figure className="ct-panel">
      {p.bubbles && (
        <div className="ct-talk">
          {p.bubbles.map((b, i) => (
            <BubbleView key={i} b={b} />
          ))}
        </div>
      )}
      {p.narration && (
        <div className="ct-narr">
          <span className="ct-narr-face" aria-hidden="true">
            <Mascot size={40} pose="stand" />
          </span>
          <p>{p.narration}</p>
        </div>
      )}
      <img src={src} alt={p.alt} width={1200} height={896} loading="lazy" decoding="async" />
    </figure>
  );
}

export function CaseToons({ openChat }: Props) {
  const [idx, setIdx] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const ep = CASE_TOONS[idx];
  const next = (idx + 1) % CASE_TOONS.length;

  const goNext = () => {
    setIdx(next);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="cases" className="ct-sec">
      <div className="wrap">
        <div className="reveal ct-head">
          <span className="eyebrow">사례로 보는 퇴사히어로</span>
          <h2 className="h2">
            이런 상황에서 사무소는
            <br />
            <span className="mark-hl">이렇게 움직였습니다</span>
          </h2>
          <p className="lead">
            실제 상담 사례 여러 건을 섞어 다시 구성한 웹툰입니다. 이름·회사·업종·지역은 바꾸거나 뺐고, 그림 속 인물은
            연출입니다.
          </p>
        </div>

        <div className="ct-tabs" role="tablist" aria-label="사례 웹툰 고르기">
          {CASE_TOONS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`ct-tab-${t.id}`}
              aria-selected={i === idx}
              aria-controls="ct-episode"
              className={`ct-tab${i === idx ? " on" : ""}`}
              onClick={() => setIdx(i)}
            >
              <span className="ct-tab-n">{i + 1}</span>
              {t.title}
            </button>
          ))}
        </div>

        <div
          className="ct-ep"
          id="ct-episode"
          role="tabpanel"
          aria-labelledby={`ct-tab-${ep.id}`}
          ref={topRef}
        >
          <div className="ct-strip">
            <div className="ct-ep-head">
              <span className="ct-ep-n">사례 {idx + 1}</span>
              <h3>{ep.title}</h3>
              <p>{ep.summary}</p>
            </div>
            {ep.panels.map((p, i) => (
              <PanelView key={`${ep.id}-${i}`} p={p} src={`/cases/${ep.id}-${i + 1}.webp`} />
            ))}
          </div>

          <aside className="ct-side">
            <div className="ct-steps">
              <h4>이런 사례에서 사무소가 한 일</h4>
              <ol>
                {ep.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              {ep.lawNote && <p className="ct-law">{ep.lawNote}</p>}
              <p className="ct-warn">사안마다 사실관계가 달라 진행과 결과도 다릅니다.</p>
            </div>
            <div className="ct-cta">
              <button type="button" className="btn primary" onClick={openChat}>
                <Icon name="chat" size={18} /> 비슷한 상황, 카톡으로 문의
              </button>
              <a className="btn yellow" href="/diagnose">
                내 상황 진단해 보기 →
              </a>
              {ep.more && (
                <a className="ct-more" href={ep.more.href}>
                  {ep.more.label} →
                </a>
              )}
              <button type="button" className="ct-next" onClick={goNext}>
                다음 사례 보기: {CASE_TOONS[next].title} →
              </button>
            </div>
          </aside>
        </div>

        <p className="ct-foot">
          여러 실제 상담을 바탕으로 다시 구성한 이야기로, 특정 의뢰인의 사건이 아닙니다. 광고책임변호사 김창희 · 법률사무소
          청송law
        </p>
      </div>
    </section>
  );
}
