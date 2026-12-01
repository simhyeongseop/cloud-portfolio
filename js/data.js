/**
 * 프로젝트 데이터 (기획서 S03) — 미리보기 모드용
 * - 실제 사이트는 AppSync + DynamoDB(Projects 테이블)에서 불러옵니다. (js/api.js)
 * - 이 파일은 api.js의 AppSync 주소·키가 비어 있을 때만 쓰이며, DynamoDB 내용과 같게 맞춰 둡니다.
 * - date: 미리보기 모드의 최신순 정렬 기준 (YYYY-MM)
 */
window.PROJECTS = [
  {
    projectId: "p1",
    title: "RUBY: AI 에이전트 자동화 공격 방어 프록시",
    program: "화이트햇스쿨 4기",
    date: "2026-11",
    summary:
      "AI 에이전트의 자동화 공격을 탐지·방어하는 웹앱 방어 프록시를 제작하고 방어 방법론을 제시했습니다. 요청의 위험도를 점수화해 4단계 정책으로 기만·지연·속도 제한을 적용하며, 클라이언트마다 API 경로를 난수 별칭으로 바꾸는 '경로 별칭' 방어 기법을 구현했습니다.",
    tags: ["웹 보안", "AI 에이전트", "Python", "FastAPI", "Docker"],
    period: "2026.04 ~ 2026.11",
    role: "팀원 · 방어(Defense) 파트 - 경로 별칭(Path Alias) 방어 기법 구현",
    tech: ["웹 보안", "AI 에이전트", "Python", "FastAPI", "Docker"],
    results: ["화이트햇스쿨 4기 수료"],
    links: [{ label: "GitHub", url: "https://github.com/WHS4-RUBY/ruby" }],
  },
  {
    projectId: "p2",
    title: "법률상담 AI 에이전트",
    program: "26블록체인AI해커톤",
    date: "2026-10",
    summary:
      "법률 도움이 필요한 사용자의 질문을 이해하고 상담해 주는 AI 에이전트를 블록체인과 결합해 제작했습니다. 팀장으로서 아이디어 기획과 발표를 맡아 최우수상(충남대학교 총장상)을 수상했습니다.",
    tags: ["AI 에이전트", "블록체인", "해커톤"],
    period: "2026.09 ~ 2026.11",
    role: "팀장 - 아이디어 기획 및 발표",
    tech: ["AI 에이전트", "블록체인", "해커톤"],
    results: ["최우수상(충남대학교 총장상)"],
    links: [
      { label: "GitHub", url: "https://github.com/Ma-eum-i/maeumi-blockchain" },
      { label: "시연 영상", url: "https://youtu.be/94QCPK25A68" },
    ],
  },
  {
    projectId: "p3",
    title: "시각장애인을 위한 역사 내 길안내 IoT 기기",
    program: "충청권 피지컬 AI 부트캠프",
    date: "2026-09",
    summary:
      "시각장애인이 지하철 역사 안에서 목적지까지 스스로 이동할 수 있도록 길을 안내하는 IoT 기기를 기획하고 제작한 개인 프로젝트입니다.",
    tags: ["피지컬 AI", "IoT", "접근성"],
    period: "2026.04 ~ 2026.11",
    role: "개인 프로젝트 - 기획부터 구현까지 단독 수행",
    tech: ["피지컬 AI", "IoT", "접근성"],
    results: ["충청권 피지컬 AI 부트캠프 과정 수료"],
    links: [],
  },
];
