/* 화면 동작 (기획서 3장: 기능 1 프로젝트 자세히 보기 / 기능 2 방명록 작성·조회) */
(function () {
  const api = window.PortfolioAPI;
  const $ = (sel) => document.querySelector(sel);

  /** 안전한 DOM 생성 도우미 (사용자 입력은 항상 textContent로 넣어 XSS 방지) */
  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v);
    }
    [].concat(children).forEach((c) => c && node.append(c));
    return node;
  }

  function showToast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ---------- 상단 메뉴: 현재 섹션 강조 ---------- */
  const navLinks = document.querySelectorAll(".nav-links a");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  document.querySelectorAll("main section").forEach((s) => observer.observe(s));

  /* ---------- 기능 1: 프로젝트 목록 + 상세 창 ---------- */
  const projectList = $("#project-list");
  const modal = $("#project-modal");
  const modalBody = $("#modal-body");
  let lastTrigger = null;

  async function loadProjects() {
    try {
      const projects = await api.listProjects();
      projectList.replaceChildren(...projects.map(renderProjectCard));
    } catch (e) {
      console.error(e);
      projectList.replaceChildren(el("p", { class: "error-box", text: "잠시 후 다시 시도해 주세요." }));
    }
  }

  function renderProjectCard(p) {
    const btn = el("button", { type: "button", class: "btn btn-outline", text: "자세히 보기" });
    btn.addEventListener("click", () => openProject(p.projectId, btn));
    return el("article", { class: "card project-card" }, [
      el("p", { class: "project-program", text: p.program }),
      el("h3", { text: p.title }),
      el("p", { class: "project-summary", text: p.summary }),
      el("ul", { class: "tags" }, (p.tags || []).map((t) => el("li", { text: t }))),
      btn,
    ]);
  }

  async function openProject(projectId, trigger) {
    lastTrigger = trigger;
    modalBody.replaceChildren(el("p", { class: "muted", text: "불러오는 중…" }));
    showModal();
    try {
      const p = await api.getProject(projectId);
      const list = (arr) => el("ul", {}, (arr || []).map((x) => el("li", { text: x })));
      const links = (p.links || []).map((l) =>
        el("a", { class: "btn btn-outline", href: l.url, target: "_blank", rel: "noopener noreferrer", text: l.label })
      );
      const parts = [
        el("p", { class: "project-program", text: p.program }),
        el("h3", { id: "modal-title", text: p.title }),
        el("dl", { class: "detail-list" }, [
          el("dt", { text: "기간" }), el("dd", { text: p.period || "-" }),
          el("dt", { text: "담당 역할" }), el("dd", { text: p.role || "-" }),
          el("dt", { text: "사용 기술" }), el("dd", {}, el("ul", { class: "tags" }, (p.tech || []).map((t) => el("li", { text: t })))),
          el("dt", { text: "결과" }), el("dd", {}, list(p.results)),
        ]),
      ];
      if (links.length) parts.push(el("div", { class: "detail-links" }, links));
      modalBody.replaceChildren(...parts);
    } catch (e) {
      console.error(e);
      modalBody.replaceChildren(el("h3", { id: "modal-title", text: "잠시 후 다시 시도해 주세요." }));
    }
  }

  function showModal() {
    modal.hidden = false;
    document.body.classList.add("modal-open");
    modal.querySelector(".modal-close").focus();
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastTrigger) lastTrigger.focus({ preventScroll: true }); // 프로젝트 목록 위치로 복귀
  }
  modal.addEventListener("click", (e) => { if (e.target.hasAttribute("data-close")) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  /* ---------- 기능 2: 방명록 ---------- */
  const form = $("#guestbook-form");
  const listEl = $("#guestbook-list");
  const moreBtn = $("#gb-more");
  const submitBtn = $("#gb-submit");
  const counter = $("#gb-counter");
  const msgInput = $("#gb-message");
  let nextToken = null;

  $("#gb-mode").textContent = api.isRemote
    ? ""
    : "※ 미리보기 모드: 작성한 글은 이 브라우저에만 저장됩니다. (js/api.js에 AppSync 주소·키를 넣으면 연결됩니다)";

  const RULES = {
    name: (v) => (!v.trim() ? "이름을 입력해 주세요." : v.trim().length > 20 ? "이름은 20자 이내로 입력해 주세요." : ""),
    org: (v) => (v.trim().length > 30 ? "소속은 30자 이내로 입력해 주세요." : ""),
    message: (v) => (!v.trim() ? "메시지를 입력해 주세요. (공백만 입력할 수 없습니다)" : v.trim().length > 200 ? "메시지는 200자 이내로 입력해 주세요." : ""),
  };

  function setError(field, msg) {
    const input = form.elements[field];
    input.closest(".field").classList.toggle("has-error", Boolean(msg));
    $("#gb-" + field + "-error").textContent = msg;
  }

  function validate() {
    let ok = true;
    for (const field of Object.keys(RULES)) {
      const msg = RULES[field](form.elements[field].value);
      setError(field, msg);
      if (msg) ok = false;
    }
    return ok;
  }

  // 입력하면 해당 칸의 오류 문구를 지움
  Object.keys(RULES).forEach((field) =>
    form.elements[field].addEventListener("input", () => setError(field, ""))
  );
  msgInput.addEventListener("input", () => (counter.textContent = msgInput.value.length + " / 200"));

  // 서버(AppSync)는 UTC로 저장하므로, 방문자 위치와 관계없이 한국 시간(KST)으로 표시합니다.
  const KST = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  });
  function formatDate(iso) {
    const p = {};
    KST.formatToParts(new Date(iso)).forEach((x) => (p[x.type] = x.value));
    return `${p.year}.${p.month}.${p.day} ${p.hour}:${p.minute}`;
  }

  function renderEntry(item, isNew) {
    return el("li", { class: "gb-item" + (isNew ? " gb-item--new" : "") }, [
      el("div", { class: "gb-item-head" }, [
        el("span", { class: "gb-name", text: item.name }),
        item.org ? el("span", { class: "gb-org", text: item.org }) : null,
        el("time", { class: "gb-date", datetime: item.createdAt, text: formatDate(item.createdAt) }),
      ]),
      el("p", { class: "gb-message", text: item.message }),
    ]);
  }

  function updateEmptyState() {
    const empty = listEl.querySelector(".gb-empty");
    const hasItems = listEl.querySelector(".gb-item");
    if (!hasItems && !empty) listEl.append(el("li", { class: "gb-empty", text: "첫 방명록을 남겨 주세요!" }));
    if (hasItems && empty) empty.remove();
  }

  async function loadGuestbook(append) {
    try {
      const page = await api.listGuestbook(10, append ? nextToken : null);
      const nodes = page.items.map((it) => renderEntry(it, false));
      append ? listEl.append(...nodes) : listEl.replaceChildren(...nodes);
      nextToken = page.nextToken;
      moreBtn.hidden = !nextToken;
    } catch (e) {
      console.error(e);
      if (!append) listEl.replaceChildren(el("li", { class: "gb-empty", text: "잠시 후 다시 시도해 주세요." }));
      else showToast("잠시 후 다시 시도해 주세요.");
      return;
    }
    updateEmptyState();
  }

  moreBtn.addEventListener("click", () => loadGuestbook(true));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) return;
    submitBtn.disabled = true;
    try {
      const saved = await api.createGuestbook({
        name: form.elements.name.value.trim(),
        org: form.elements.org.value.trim(),
        message: form.elements.message.value.trim(),
      });
      listEl.prepend(renderEntry(saved, true)); // 새 글을 목록 맨 위에 표시
      updateEmptyState();
      form.reset();
      counter.textContent = "0 / 200";
      showToast("방명록이 등록되었습니다");
    } catch (err) {
      console.error(err);
      showToast("잠시 후 다시 시도해 주세요.");
    } finally {
      submitBtn.disabled = false;
    }
  });

  loadProjects();
  loadGuestbook(false);
})();
