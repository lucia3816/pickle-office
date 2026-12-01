# W.P 작업실

비밀번호로 잠긴 개인 대시보드입니다.

- 정적 페이지(HTML/CSS/JS)만으로 동작하며, 빌드 과정이 없습니다.
- **내용은 저장소에 평문으로 존재하지 않습니다.** 데이터는 `data.json`(로컬 전용)을
  `encrypt.py` 로 암호화한 `encrypted-data.js` 에만 들어 있고, 비밀번호가 맞을 때
  브라우저 안에서만(Web Crypto) 풀립니다.
- `<meta name="robots" content="noindex, nofollow, noarchive">` 와 `robots.txt` 로
  검색엔진 수집을 막아 두었습니다.

## 구성

```
index.html          잠금 화면 + 빈 껍데기 (내용 없음)
styles.css          색·타이포·반응형 레이아웃, 잠금 화면
app.js              잠금 해제(복호화)와 화면 그리기 — 데이터 없음
encrypted-data.js   암호문 (PBKDF2-HMAC-SHA256 600,000회 + AES-256-GCM)
encrypt.py          암호문 만드는 스크립트
robots.txt          검색엔진 차단
assets/sehwa-room.jpg 잠금 해제 뒤 보이는 히어로 일러스트 (원본 PNG는 downloads/)
```

## 올리지 않는 파일 (`.gitignore`)

- `data.json` — 대시보드 평문 데이터
- `.lock-key` — 비밀번호 (로컬 전용, 권한 600)

이 두 파일이 없으면 사이트를 고칠 수 없으니, 새로 만들 때는 따로 보관합니다.

## 데이터 고치고 다시 올리기

```bash
# 1) data.json 수정 (hero·summaries·revenue.items·items …)
# 2) 암호문 다시 만들기 (비밀번호는 .lock-key 또는 WP_PASSPHRASE 환경변수에서 읽음)
python3 encrypt.py
#    → encrypted-data.js 갱신 + index.html 의 ?v= 값 자동 갱신
# 3) 열리는지 확인
python3 encrypt.py --check
# 4) 커밋 & 푸시
git add -A && git commit -m "작업실 데이터 갱신" && git push origin main
```

`data.json` 을 커밋하지 마세요. `encrypted-data.js` 와 `index.html` 만 올라가야 합니다.

## 화면

- 잠금 화면: 자물쇠 아이콘 + 비밀번호 입력 + 열기 버튼. 틀리면 오류 문구와 흔들림.
- 잠금 해제 후: 히어로 카드(요약 칩·레오 일러스트) + 누적 수익 합계 + 카테고리 탭 + 검색 + 항목 카드.
- 오른쪽 위 `🔒 잠금` 버튼을 누르면 세션 저장을 지우고 잠금 화면으로 돌아갑니다.
- 같은 탭에서 새로고침하면 `sessionStorage` 덕분에 다시 넣지 않아도 열립니다(탭을 닫으면 사라짐).
