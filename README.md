# 심형섭 포트폴리오 (자기소개 웹앱)

클라우드 SA 직무를 목표로 하는 포트폴리오 원페이지 사이트입니다.

## 아키텍처

- **정적 호스팅:** Amazon S3 (퍼블릭 액세스 차단) + CloudFront (OAC)
- **API:** AWS AppSync (GraphQL, API 키 인증) + Amazon DynamoDB (Projects, Guestbook)

## 구조

```
index.html        S01 Home ~ S05 방명록 (원페이지)
css/style.css     스타일
js/data.js        프로젝트 데이터 (미리보기 모드용)
js/api.js         데이터 접근 계층 (미리보기 모드 / AppSync)
js/main.js        화면 동작 (프로젝트 상세 창, 방명록)
assets/           이력서 PDF 등 (resume.pdf)
```

## 배포

```powershell
aws s3 sync . s3://<버킷이름> --exclude ".git/*" --exclude ".gitignore" --exclude "README.md" --exclude "Claude outputs/*"
aws cloudfront create-invalidation --distribution-id <배포ID> --paths "/*"
```
