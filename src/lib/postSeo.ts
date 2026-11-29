// 칼럼별 덮어쓰기 — Firestore 글은 그대로 두고 검색 제목·설명, 화면 글(h1·첫 답·본문·태그·작성자·고친 날)을 바꾼다
// 근거: 2026-10-15 네이버 서치어드바이저 점검(제목·설명), 2026-11-29 구글 2단계(6~10위 검색어 → 5위 안).
// Firestore 글을 직접 고치지 않는 이유: 관리자 계정이 GitHub 시크릿에만 있고, 되돌리기도 코드보다 어렵다.
//
// 값은 src/content/posts/overrides.json 한 곳에 둔다(본문은 같은 폴더의 md). 같은 파일을
// - 화면: 칼럼 글(BlogPost)·칼럼 목록 카드(BlogList)가 applyPostOverride로,
// - 빌드: scripts/prerender-posts.mjs가 프리렌더 글·챗봇 지식(_blog-knowledge.ts)·공유 그림 제목에,
//   그리고 functions/_postOverrides.ts(자동 생성)로 RSS·llms.txt에 쓴다.
// 관리자 화면에서 Firestore 글을 고쳐도 여기에 덮어쓰기가 있으면 밖에는 이 값이 보인다 — 그 글은 이 파일을 고친다.
// 사이트맵 lastmod는 Firestore 발행일을 그대로 쓴다.
// 조문·고시·판례는 korean-law(법제처)와 중앙노동위원회 안내로 확인한 것만 쓴다(2026-10-15, 2026-11-29).
// 작성자: 검토 기록이 없는 글은 “자료 정리 법률사무소 청송law”(aio 스킬 §9-4). 검토 뒤에만 “검토 김창희 변호사 · 검토일”.

import type { PostDoc } from "../firebase";
import overridesJson from "../content/posts/overrides.json";
import freeLaborAttorneySupport from "../content/posts/free-labor-attorney-support.md?raw";
import annualLeaveRefusal from "../content/posts/annual-leave-refusal-before-resignation.md?raw";

export type PostSeoOverride = {
  title?: string;
  description?: string;
  h1?: string;
  excerpt?: string; // 글 맨 위 두괄식 답(lead-box)·목록 카드 요약
  body?: string;
  tags?: string[]; // 화면 태그·meta keywords
  author?: string;
  updatedAt?: string; // 실제로 고친 날(ISO)
};

type OverrideJson = Omit<PostSeoOverride, "body"> & { bodyFile?: string };

const BODIES: Record<string, string> = {
  "free-labor-attorney-support.md": freeLaborAttorneySupport,
  "annual-leave-refusal-before-resignation.md": annualLeaveRefusal,
};

export const POST_SEO_OVERRIDES: Record<string, PostSeoOverride> = Object.fromEntries(
  Object.entries(overridesJson as Record<string, OverrideJson>).map(([slug, { bodyFile, ...rest }]) => [
    slug,
    { ...rest, ...(bodyFile ? { body: BODIES[bodyFile] } : {}) },
  ])
);

// Firestore 글(라이브·프리렌더)에 덮어쓰기를 합친다. 덮어쓰기가 없는 글은 그대로 돌려준다.
export function applyPostOverride(post: PostDoc): PostDoc {
  const o = POST_SEO_OVERRIDES[post.slug];
  if (!o) return post;
  return {
    ...post,
    title: o.h1 ?? post.title,
    excerpt: o.excerpt ?? post.excerpt,
    body: o.body ?? post.body,
    tags: o.tags ?? post.tags,
    author: o.author ?? post.author,
    updatedAt: o.updatedAt
      ? { seconds: Math.floor(new Date(o.updatedAt).getTime() / 1000), nanoseconds: 0 }
      : post.updatedAt,
  };
}
