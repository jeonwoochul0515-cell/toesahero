// 빌드타임에 Firestore의 published 블로그 글을 정적 모듈(src/generated/posts.ts)로 떨어뜨린다.
// 목적: vite-react-ssg 프리렌더 시점에 글 본문/메타/JSON-LD가 HTML에 직렬화되도록 한다.
// posts 컬렉션은 보안 규칙상 published 글을 인증 없이 read 가능(sitemap.xml.ts 와 동일 패턴).

import { writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = resolve(__dirname, "../src/generated/posts.ts");
const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || "durable-binder-457823-g3";

// 칼럼별 덮어쓰기(src/content/posts/overrides.json — 화면은 src/lib/postSeo.ts가 같은 파일을 쓴다).
// 프리렌더 글·챗봇 지식·공유 그림 제목에 같은 값을 넣고, RSS·llms.txt용으로 functions/_postOverrides.ts를 만든다.
const OVERRIDE_DIR = resolve(__dirname, "../src/content/posts");
const OVERRIDES_FN_PATH = resolve(__dirname, "../functions/_postOverrides.ts");

function loadOverrides() {
  const raw = JSON.parse(readFileSync(resolve(OVERRIDE_DIR, "overrides.json"), "utf8"));
  const out = {};
  for (const [slug, { bodyFile, ...rest }] of Object.entries(raw)) {
    out[slug] = { ...rest, ...(bodyFile ? { body: readFileSync(resolve(OVERRIDE_DIR, bodyFile), "utf8") } : {}) };
  }
  return out;
}
const OVERRIDES = loadOverrides();

function applyOverride(p) {
  const o = OVERRIDES[p.slug];
  if (!o) return p;
  return {
    ...p,
    title: o.h1 ?? p.title,
    excerpt: o.excerpt ?? p.excerpt,
    body: o.body ?? p.body,
    tags: o.tags ?? p.tags,
    author: o.author ?? p.author,
    updatedAt: o.updatedAt ? { seconds: Math.floor(new Date(o.updatedAt).getTime() / 1000), nanoseconds: 0 } : p.updatedAt,
  };
}

function writeFunctionOverrides() {
  const items = Object.fromEntries(
    Object.entries(OVERRIDES).map(([slug, o]) => [
      slug,
      { title: o.h1, excerpt: o.excerpt, body: o.body, tags: o.tags, author: o.author },
    ])
  );
  const src =
    "// 자동 생성 파일 — 수정 금지. `node scripts/prerender-posts.mjs`(빌드 prebuild)가 src/content/posts/overrides.json으로 만든다.\n" +
    "// RSS·llms.txt가 Firestore 글 대신 내보낼 칼럼별 덮어쓰기(제목·요약·본문·태그·작성자).\n" +
    "export const POST_OVERRIDES: Record<string, { title?: string; excerpt?: string; body?: string; tags?: string[]; author?: string }> = " +
    `${JSON.stringify(items, null, 2)};\n`;
  writeFileSync(OVERRIDES_FN_PATH, src, "utf8");
}
writeFunctionOverrides();

// Firestore REST: status == "published" 글 전체(본문 포함)
async function fetchPublishedPosts() {
  const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`;
  const body = {
    structuredQuery: {
      from: [{ collectionId: "posts" }],
      where: {
        fieldFilter: {
          field: { fieldPath: "status" },
          op: "EQUAL",
          value: { stringValue: "published" },
        },
      },
      orderBy: [{ field: { fieldPath: "publishedAt" }, direction: "DESCENDING" }],
      limit: 200,
    },
  };
  const resp = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!resp.ok) throw new Error(`runQuery ${resp.status}: ${await resp.text()}`);
  const rows = await resp.json();
  return rows
    .filter((r) => r.document?.fields)
    .map((r) => decodePost(r.document));
}

// Firestore REST 문서 → PostDoc 형태
function decodePost(docu) {
  const f = docu.fields;
  const s = (v) => v?.stringValue ?? "";
  const ts = (v) => {
    const iso = v?.timestampValue;
    if (!iso) return null;
    const ms = new Date(iso).getTime();
    return Number.isNaN(ms) ? null : { seconds: Math.floor(ms / 1000), nanoseconds: 0 };
  };
  const arr = (v) => (v?.arrayValue?.values ?? []).map((x) => x.stringValue ?? "").filter(Boolean);
  return {
    id: docu.name.split("/").pop(),
    slug: s(f.slug),
    // title/excerpt 는 SERP·OG·AI 인용에 그대로 노출되므로 앞뒤 공백 정리(본문은 보존).
    title: s(f.title).trim(),
    excerpt: s(f.excerpt).trim(),
    body: s(f.body),
    tags: arr(f.tags),
    coverEmoji: f.coverEmoji?.stringValue || undefined,
    author: s(f.author),
    status: "published",
    publishedAt: ts(f.publishedAt) ?? ts({ timestampValue: docu.updateTime }),
    createdAt: ts(f.createdAt),
    updatedAt: ts(f.updatedAt),
  };
}

function writeModule(posts) {
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  const header =
    "// 자동 생성 파일 — 수정 금지. `node scripts/prerender-posts.mjs`(빌드 prebuild)가 Firestore published 글을 박아 넣는다.\n" +
    'import type { PostDoc } from "../firebase";\n\n';
  const data = `export const PRERENDERED_POSTS: PostDoc[] = ${JSON.stringify(posts, null, 2)};\n`;
  writeFileSync(OUT_PATH, header + data, "utf8");
}

// 히로 챗봇(functions/api/chat.ts)용 블로그 지식 모듈.
// posts.ts를 functions에서 직접 import하면 firebase.ts(DOM 의존)까지 functions tsconfig로
// 타입체크되어 깨지므로, 의존성 없는 자급자족 모듈(제목·경로·요지만)을 따로 떨어뜨린다.
const KNOWLEDGE_PATH = resolve(__dirname, "../functions/api/_blog-knowledge.ts");

function writeKnowledge(posts) {
  const items = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
  }));
  const src =
    "// 자동 생성 파일 — 수정 금지. `node scripts/prerender-posts.mjs`(빌드 prebuild)가 생성한다.\n" +
    "// 히로 챗봇이 칼럼을 경로와 함께 안내할 수 있게 하는 지식 목록(제목·경로·요지만).\n" +
    `export const BLOG_KNOWLEDGE: { slug: string; title: string; excerpt: string }[] = ${JSON.stringify(items, null, 2)};\n`;
  writeFileSync(KNOWLEDGE_PATH, src, "utf8");
}

try {
  const posts = (await fetchPublishedPosts()).map(applyOverride);
  writeModule(posts);
  writeKnowledge(posts);
  console.log(`[prerender-posts] ${posts.length}개 글 → src/generated/posts.ts + functions/api/_blog-knowledge.ts`);
} catch (e) {
  // 네트워크 실패해도 빌드를 막지 않는다(고정 라우트는 프리렌더 유지). 단 기존 산출물이 없으면 빈 모듈 생성.
  console.warn(`[prerender-posts] 글 조회 실패, 빈/기존 모듈 유지: ${e.message}`);
  if (!existsSync(OUT_PATH)) writeModule([]);
  if (!existsSync(KNOWLEDGE_PATH)) writeKnowledge([]);
}
