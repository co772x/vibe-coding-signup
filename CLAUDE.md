# 바이브코딩 교육 참가 신청 사이트

## 목표
디캠프 배치 스타일의 바이브코딩 교육 참가자 모집 랜딩페이지. 
참가자 정보를 Google Sheets에 저장.

## 기술
- 단일 HTML 파일 (index.html) — 프레임워크 없이 순수 HTML/CSS/JS
- Google Apps Script 웹훅으로 스프레드시트 연동
- 포트: python3 -m http.server 6262

## 디자인 — 디캠프 배치 스타일

### 컬러
- 배경: `#000000` (블랙)
- 텍스트: `#FFFFFF` 
- 액센트: `#E8572A` (디캠프 오렌지)
- 보조: `#F4845F` (따뜻한 오렌지)
- 카드 배경: `#111111`
- 보더: `#222222`
- 서브텍스트: `#888888`

### 타이포
- 폰트: Pretendard (CDN), fallback sans-serif
- 타이틀: 48px bold
- 서브타이틀: 20px
- 본문: 16px
- 캡션: 13px

### 레이아웃
- 중앙 정렬, max-width 640px
- 상단: 따뜻한 오렌지 글로우 효과 (radial gradient)
- 모바일 반응형

## 페이지 구성

### 히어로 섹션
- 제목: "바이브코딩 교육"
- 부제: "AI와 함께하는 새로운 개발 경험"
- 날짜/장소 정보

### 교육 소개 (간단)
- 3~4줄 소개
- 대상: 누구나
- 일시: 2026년 3월 24일 (화)

### 신청 폼
입력 필드:
1. 이름 (필수)
2. 이메일 (필수) 
3. 연락처 (필수)
4. 소속 (선택)
5. 바이브코딩/AI 경험 수준 — 라디오: 없음 / 조금 / 많이
6. 기대하는 점 (선택, textarea)

제출 버튼: "신청하기" (오렌지 배경)

### 제출 후
- 폼 숨기고 "신청 완료!" 메시지
- 애니메이션 체크마크

## Google Sheets 연동

스프레드시트 ID: `1ym-gv5vXOtcs6OXpcnKnmKJk_yzVabcIQRZeeyjHFps`

### 방법: Google Apps Script 웹앱

스프레드시트 → 확장 프로그램 → Apps Script → 아래 코드 붙여넣기:

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(),
    data.name,
    data.email, 
    data.phone,
    data.org,
    data.experience,
    data.expectation
  ]);
  return ContentService.createTextOutput(JSON.stringify({result: 'ok'}))
    .setMimeType(ContentService.MimeType.JSON);
}
```

배포: 새 배포 → 웹 앱 → 액세스: 모든 사용자 → 배포 URL 복사

프론트에서 해당 URL로 fetch POST.

**중요**: Apps Script URL은 환경변수가 아니라 HTML에 직접 넣음 (단일 파일이니까).
일단 placeholder URL로 만들고, 실제 URL은 나중에 교체.

## 빌드
```bash
cd ~/projects/vibe-coding-signup
python3 -m http.server 6262 --bind 127.0.0.1
```
