/**
 * 프로젝트 데이터 (기획서 S03)
 * - 지금은 이 파일의 데이터를 화면에 표시합니다.
 * - 이후 AppSync + DynamoDB(Projects 테이블)를 연결하면 api.js가 이 데이터 대신 AppSync에서 불러옵니다.
 * - '[작성 필요]' 표시된 부분은 실제 내용으로 바꿔 주세요.
 * - date: 최신순 정렬 기준 (YYYY-MM)
 */
window.PROJECTS = [
  {
    projectId: "whitehat-4",
    title: "AI 에이전트 자동화 공격 방어 프록시",
    program: "화이트햇스쿨 4기",
    date: "2026-03", // [작성 필요] 실제 시점
    summary: "AI 에이전트의 자동화 공격을 방어하는 웹앱 방어 프록시를 제작하고 방어 방법론을 제시했습니다.",
    tags: ["웹 보안", "AI 에이전트", "프록시"],
    period: "[작성 필요] 예: 2026.01 ~ 2026.03",
    role: "[작성 필요] 예: 방어 프록시 설계 및 구현, 탐지 규칙 작성",
    tech: ["[작성 필요] 예: Python", "Docker", "Nginx"],
    results: ["AI 에이전트 자동화 공격 대응을 위한 웹앱 방어 프록시 제작", "자동화 공격 방어 방법론 제시"],
    links: [
      // { label: "GitHub", url: "https://github.com/..." },
    ],
  },
  {
    projectId: "blockchain-ai-hackathon-26",
    title: "법률상담 AI 에이전트",
    program: "26 블록체인·AI 해커톤",
    date: "2026-02", // [작성 필요]
    summary: "사용자의 질문을 이해하고 법률 정보를 안내하는 법률상담 AI 에이전트를 제작했습니다.",
    tags: ["AI 에이전트", "LLM", "해커톤"],
    period: "[작성 필요]",
    role: "[작성 필요]",
    tech: ["[작성 필요]"],
    results: ["법률상담 AI 에이전트 제작", "[작성 필요] 예: 수상 내역, 시연 결과"],
    links: [],
  },
  {
    projectId: "physical-ai-bootcamp",
    title: "피지컬 AI 실습 프로젝트",
    program: "충청권 피지컬 AI 부트캠프",
    date: "2026-01", // [작성 필요]
    summary: "피지컬 AI 과정을 수료하며 실습 프로젝트를 수행했습니다.",
    tags: ["피지컬 AI", "부트캠프"],
    period: "[작성 필요]",
    role: "[작성 필요]",
    tech: ["[작성 필요]"],
    results: ["피지컬 AI 과정 수료", "[작성 필요] 실습 프로젝트 결과"],
    links: [],
  },
];
