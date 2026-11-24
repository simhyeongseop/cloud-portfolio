/**
 * 데이터 접근 계층 (기획서 4장: AppSync GraphQL API + DynamoDB)
 *
 * ▶ 지금(1단계): APPSYNC_URL이 비어 있으므로 "미리보기 모드"로 동작합니다.
 *    - 프로젝트: js/data.js 데이터를 사용
 *    - 방명록: 이 브라우저(localStorage)에만 임시 저장
 *
 * ▶ 이후(AppSync 연결): 아래 CONFIG에 AppSync API URL과 API 키를 넣으면
 *    listProjects / getProject / listGuestbook / createGuestbook 을 AppSync로 호출합니다.
 *    (GraphQL 필드 이름은 실제 스키마에 맞춰 조정하세요)
 */
(function () {
  const CONFIG = {
    APPSYNC_URL: "", // 예: https://xxxxxxxx.appsync-api.ap-northeast-2.amazonaws.com/graphql
    APPSYNC_API_KEY: "", // 예: da2-xxxxxxxxxxxx (공개되는 값이므로 권한을 최소로 두세요)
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

  const Q = {
    listProjects: `query { listProjects { items { projectId title program date summary tags } } }`,
    getProject: `query($projectId: ID!) { getProject(projectId: $projectId) {
      projectId title program date summary tags period role tech results links { label url } } }`,
    listGuestbook: `query($limit: Int, $nextToken: String) { listGuestbook(limit: $limit, nextToken: $nextToken) {
      items { name org message createdAt } nextToken } }`,
    createGuestbook: `mutation($input: CreateGuestbookInput!) { createGuestbook(input: $input) {
      name org message createdAt } }`,
  };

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
        return data.listProjects.items.slice().sort(byDateDesc).slice(0, 3);
      }
      return (window.PROJECTS || []).slice().sort(byDateDesc).slice(0, 3);
    },

    async getProject(projectId) {
      if (isRemote) {
        const data = await gql(Q.getProject, { projectId });
        return data.getProject;
      }
      const p = (window.PROJECTS || []).find((x) => x.projectId === projectId);
      if (!p) throw new Error("프로젝트를 찾을 수 없습니다");
      return p;
    },

    /** 최신순 limit개. nextToken으로 다음 페이지 요청 */
    async listGuestbook(limit = 10, nextToken = null) {
      if (isRemote) {
        const data = await gql(Q.listGuestbook, { limit, nextToken });
        return data.listGuestbook;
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
        const data = await gql(Q.createGuestbook, { input });
        return data.createGuestbook;
      }
      const item = { ...input, createdAt: new Date().toISOString() };
      const all = readLocal();
      all.push(item);
      writeLocal(all);
      return item;
    },
  };
})();
