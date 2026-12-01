/**
 * 데이터 접근 계층 (기획서 4장: AppSync GraphQL API + DynamoDB)
 *
 * ▶ CONFIG에 AppSync API URL과 API 키가 있으면 AppSync로 호출합니다.
 *    - listProjects / getProject  → DynamoDB Projects 테이블 (PK: projectId)
 *    - listGuestbook / createGuestbook → DynamoDB Guestbook 테이블 (PK: pk="GUESTBOOK", SK: createdAt)
 *
 * ▶ 두 값이 비어 있으면 "미리보기 모드"로 동작합니다.
 *    - 프로젝트: js/data.js 데이터를 사용
 *    - 방명록: 이 브라우저(localStorage)에만 임시 저장
 *
 * 화면(main.js)은 org / tech / results / links 형태로 데이터를 쓰므로,
 * AppSync 응답(affiliation / tags / result / link·demoLink)을 여기서 그 형태로 바꿔 줍니다.
 */
(function () {
  const CONFIG = {
    // AppSync 콘솔 → My AppSync API → 설정 에서 복사해 붙여넣으세요.
    APPSYNC_URL: "https://sdukctwimfcmtfofover73627y.appsync-api.ap-northeast-2.amazonaws.com/graphql", // GraphQL 엔드포인트. 예: https://xxxxxxxx.appsync-api.ap-northeast-2.amazonaws.com/graphql
    APPSYNC_API_KEY: "da2-fauzewhmqzebrcx66lmswfzqny", // API 키. 예: da2-xxxxxxxxxxxx (브라우저에 공개되는 값 → IAM 역할 권한을 최소로 둠)
  };

  const isRemote = Boolean(CONFIG.APPSYNC_URL && CONFIG.APPSYNC_API_KEY);

  // ---------- AppSync 호출 ----------
  async function gql(query, variables) {
    const res = await fetch(CONFIG.APPSYNC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": CONFIG.APPSYNC_API_KEY },
      body: JSON.stringify({ query, variables }),
    });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    if (json.errors && json.errors.length) throw new Error(json.errors[0].message);
    return json.data;
  }

  // 실제 AppSync 스키마와 같은 이름·인자를 사용합니다.
  const Q = {
    listProjects: `query { listProjects { projectId title program summary tags sortOrder } }`,
    getProject: `query($projectId: ID!) { getProject(projectId: $projectId) {
      projectId title program summary tags period role result link demoLink sortOrder } }`,
    listGuestbook: `query($limit: Int, $nextToken: String) { listGuestbook(limit: $limit, nextToken: $nextToken) {
      items { name affiliation message createdAt } nextToken } }`,
    createGuestbook: `mutation($name: String!, $affiliation: String, $message: String!) {
      createGuestbook(name: $name, affiliation: $affiliation, message: $message) {
        name affiliation message createdAt } }`,
  };

  // ---------- AppSync 응답 → 화면용 형태 변환 ----------
  /** DB에 저장된 링크라도 https 주소만 화면에 연결합니다. */
  const isSafeUrl = (url) => typeof url === "string" && /^https:\/\//i.test(url);

  function toProject(p) {
    const links = [];
    if (isSafeUrl(p.link)) links.push({ label: "GitHub", url: p.link });
    if (isSafeUrl(p.demoLink)) links.push({ label: "시연 영상", url: p.demoLink });
    return {
      projectId: p.projectId,
      title: p.title,
      program: p.program,
      summary: p.summary,
      tags: p.tags || [],
      sortOrder: p.sortOrder || 0,
      period: p.period,
      role: p.role,
      tech: p.tags || [], // 사용 기술 = 기술 태그
      results: p.result ? [p.result] : [],
      links,
    };
  }

  function toEntry(g) {
    return { name: g.name, org: g.affiliation || "", message: g.message, createdAt: g.createdAt };
  }

  // DynamoDB Scan은 순서를 보장하지 않으므로 sortOrder(클수록 최신)로 직접 정렬합니다.
  const bySortOrderDesc = (a, b) => (b.sortOrder || 0) - (a.sortOrder || 0);

  // ---------- 미리보기(로컬) 모드 ----------
  const STORAGE_KEY = "portfolio-guestbook-preview";
  let memoryStore = []; // localStorage를 쓸 수 없는 환경 대비

  function readLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return memoryStore;
    }
  }
  function writeLocal(items) {
    memoryStore = items;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (e) { /* 무시 */ }
  }

  const byDateDesc = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);

  // ---------- 공개 API ----------
  window.PortfolioAPI = {
    isRemote,

    async listProjects() {
      if (isRemote) {
        const data = await gql(Q.listProjects);
        return (data.listProjects || []).map(toProject).sort(bySortOrderDesc).slice(0, 3);
      }
      return (window.PROJECTS || []).slice().sort(byDateDesc).slice(0, 3);
    },

    async getProject(projectId) {
      if (isRemote) {
        const data = await gql(Q.getProject, { projectId });
        if (!data.getProject) throw new Error("프로젝트를 찾을 수 없습니다");
        return toProject(data.getProject);
      }
      const p = (window.PROJECTS || []).find((x) => x.projectId === projectId);
      if (!p) throw new Error("프로젝트를 찾을 수 없습니다");
      return p;
    },

    /** 최신순 limit개. nextToken으로 다음 페이지 요청 */
    async listGuestbook(limit = 10, nextToken = null) {
      if (isRemote) {
        const data = await gql(Q.listGuestbook, { limit, nextToken });
        const page = data.listGuestbook || {};
        return { items: (page.items || []).map(toEntry), nextToken: page.nextToken || null };
      }
      const all = readLocal().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      const start = nextToken ? Number(nextToken) : 0;
      const items = all.slice(start, start + limit);
      const next = start + limit < all.length ? String(start + limit) : null;
      return { items, nextToken: next };
    },

    async createGuestbook({ name, org, message }) {
      const input = { name, org: org || null, message };
      if (isRemote) {
        const data = await gql(Q.createGuestbook, { name, affiliation: org || null, message });
        return toEntry(data.createGuestbook);
      }
      const item = { ...input, createdAt: new Date().toISOString() };
      const all = readLocal();
      all.push(item);
      writeLocal(all);
      return item;
    },
  };
})();
