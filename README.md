# KS에너지 — 공장·물류창고 지붕 태양광 임대 랜딩페이지

KS에너지의 B2B 지붕 태양광 임대 사업 소개 및 무료 진단 접수 페이지입니다.
빌드 도구 없이 동작하는 정적 페이지(HTML/CSS/JS)이며, Vercel에 그대로 배포됩니다.

## 구성

| 경로 | 설명 |
| --- | --- |
| `index.html` | 원페이지(히어로 → 전력 위기·RE100 → 임대 vs 자가 비교 → 보증·실적 → 무료 진단 폼) |
| `assets/styles.css` | 디자인 토큰과 반응형 스타일 (다크 네이비 / 화이트 / 솔라 골드) |
| `assets/app.js` | 모바일 메뉴, 폼 검증, 접수 처리 (인라인 안내, `alert()` 미사용) |
| `assets/hero-rooftop.jpg`, `assets/install-detail.jpg` | 히어로·시공 디테일 이미지 |
| `assets/og-image.jpg` | OG/Twitter 카드 이미지 1200×630 |
| `assets/favicon.svg` | 파비콘 |
| `robots.txt`, `sitemap.xml` | 검색엔진 수집 설정 |
| `vercel.json` | 정적 배포 설정, 보안 헤더, 캐시 정책 |
| `tools/make_og.py` | OG 이미지 생성 스크립트 |

## 무료 진단 접수

폼은 구글 계정에 배포된 Apps Script 웹 앱으로 전송되고, 그 스크립트가
`osung02012@gmail.com`으로 메일을 보냅니다. 외부 서비스 가입 없이 무료로 동작합니다.

- 엔드포인트: `index.html`의 `form action` 값 (`https://script.google.com/macros/s/.../exec`)
- 스크립트: 구글 드라이브의 "KS에너지 무료 진단 접수" Apps Script 프로젝트
  (`doPost`가 JSON/폼 데이터를 받아 `MailApp.sendEmail`로 전송, `doGet`은 상태 확인용)
- 백업 사본: `apps-script/Code.gs` (수정 시 편집기에 붙여넣고 새 버전으로 재배포)
- 수신 이메일을 바꾸려면 스크립트의 `to` 값과 랜딩페이지의 mailto 주소를 함께 수정하고 새 버전으로 재배포합니다.
- 스크립트 응답을 읽지 못하는 환경에서는 같은 내용을 한 번 더 전송하고, 그마저 실패하면 화면에 메일 링크를 보여 줍니다.

## 로컬 확인

정적 파일이므로 별도 빌드가 필요 없습니다. 저장소 루트에서 정적 서버를 띄워 확인합니다.

```bash
python3 -m http.server 8080
# http://localhost:8080
```

## 수정 시 주의

- 수익·조건 문구는 지붕 형상·방위·구조, 한전 선로 여유에 따라 달라지므로 예시임을 밝히는 주석을 유지합니다.
- 터치 타깃 44px 이상, `aria` 라벨과 `aria-live` 안내, 키보드 포커스 표시를 유지합니다.
- 개인정보 수집·이용 동의 항목과 보유 기간 문구는 실제 운영 기준에 맞춰 갱신합니다.
