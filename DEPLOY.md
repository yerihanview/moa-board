# 모아보드 배포 체크리스트 (수업 방식)

**구성:** 코드는 **GitHub** → 사이트는 **Cloudflare Workers** → 데이터는 **Supabase**
**브라우저:** Aside
**표시:** `[Claude]` = Claude가 하는 일 · `[사용자]` = 반드시 직접 해야 하는 일 (계정 만들기, 로그인, 비밀번호 입력, 허용 버튼)

> **왜 Supabase가 필요한가:** 지금 앱은 계정·보드·카드를 방문자 각자의 브라우저(localStorage)에만 저장합니다.
> 사이트만 배포하면 링크를 받은 사람에게는 **빈 앱**이 보입니다. 같이 쓰려면 데이터를 Supabase에 둬야 합니다.

---

## 0. 준비 (내 컴퓨터)

- [x] [Claude] 저장소 clone: `C:\dev\thecircle\Week4\moa-board`
- [x] [Claude] 로컬 미리보기 서버로 앱 열어 보기 (포트 8080)
- [x] [Claude] 필요한 프로그램 확인: Git 2.53, GitHub CLI 2.105 (로그인됨, `yerihanview`), Node 24 / npm 11, Python 3.14
- [x] [Claude] Wrangler(Cloudflare CLI) 4.176.0 설치
- [x] [Claude] Aside CLI 설치
- [x] [Claude] 체크리스트를 수업 방식으로 수정
- [x] [Claude] Supabase 프로젝트를 만드는 방식을 Supabase CLI로 결정 (사용자 할 일: 가입, 로그인 허용)

> ⏸ **멈춤 1 — 체크리스트 확인**

---

## 1. Supabase 준비 (Supabase CLI로 Claude가 대신)

> `npx supabase`로 실행하므로 따로 설치하지 않습니다 (Node.js 사용).

- [x] [Claude] Aside로 Supabase 가입 페이지 열기
- [x] [Claude] 테이블 `boards`, `cards` 와 접근 규칙(RLS)을 만드는 SQL 작성 (`supabase.sql`)
- [x] [Claude] `npx supabase --version` 으로 CLI 실행 확인 (3.7.0)
- [x] [사용자] supabase.com **가입/로그인** (비밀번호는 직접 입력, GitHub 로그인도 가능)
- [x] [사용자] Claude가 `npx supabase login`을 실행하면 열리는 브라우저 화면에서 **허용(Authorize)** 누르기
- [x] [Claude] 프로젝트 `moa-board` 생성 (서울 ap-northeast-2, 조직 Studio78, ref `ctaxkvtpvdbgtpplbjul`) (DB 비밀번호는 무작위로 만들어 이 폴더 밖에 저장, 화면에 출력하지 않음) ← 만들기 전에 한 번 더 물어봅니다
- [x] [Claude] `supabase.sql` 실행 (boards·cards 테이블, RLS 켜짐 확인) (테이블·접근 규칙·실시간)
- [x] [Claude] Project URL(`https://ctaxkvtpvdbgtpplbjul.supabase.co`) 과 anon(공개) 키 조회 — `service_role` 키는 저장·출력하지 않음
- [x] [Claude] Confirm email 끄기 — 대시보드에 스위치가 안 보여서 `supabase/config.toml`(`[auth.email] enable_confirmations = false`)을 `supabase config push`로 적용 (이 항목만 바뀜, 나머지 10개 설정은 그대로)

> ⏸ **멈춤 2 — Supabase 준비 확인**

---

## 2. 코드를 Supabase로 바꾸기

- [x] [Claude] `app.js`: 가입·로그인·로그아웃·현재 사용자를 Supabase Auth로 교체
- [x] [Claude] `app.js`: 보드·카드 읽기/쓰기를 Supabase DB로 교체
- [x] [Claude] 사진은 지금처럼 브라우저에서 줄인 뒤 카드에 함께 저장 (Storage 사용 안 함)
- [x] [Claude] 다른 탭 실시간 반영을 Supabase Realtime으로 교체
- [x] [Claude] "이 브라우저에만 저장됩니다" 안내와 README의 한계 문구 수정
- [x] [Claude] 접근 규칙 점검: 로그인 없이 보드 만들기 거부, 없는 보드에 카드 거부, 읽기 허용
- [x] [사용자] 내 컴퓨터(http://localhost:8080)에서 가입 → 보드 만들기 → 카드 붙이기 → 다른 탭/기기에서 보드 링크 열기 (Claude가 가입 화면까지 열어 줍니다. 비밀번호는 직접 입력)

> ⏸ **멈춤 3 — 로컬 동작 확인**

---

## 3. GitHub에 올리기

- [x] [Claude] 저장소 공개/비공개 상태와 푸시 권한 확인 (`gh repo view`)
- [x] [Claude] 커밋에 비밀키가 없는지 확인 (공개 anon 키만 허용)
- [x] [Claude] 변경 사항 커밋 후 `git push origin main` (c020336, 저장소는 공개)

> ⏸ **멈춤 4 — GitHub 확인**

---

## 4. Cloudflare Workers에 배포

- [x] [Claude] 배포 설정 파일 추가: `wrangler.jsonc` (정적 파일 폴더 지정), `.assetsignore` (`.git`, `*.md`, `*.sql` 등 제외)
- [x] [사용자] dash.cloudflare.com **가입/로그인** (비밀번호는 직접 입력)
- [x] [사용자] **Workers & Pages → Create → Import a repository(GitHub 연결)** 로 `moa-board` 저장소를 선택하고, GitHub의 Cloudflare 앱 설치 **허용** 버튼 누르기 (Claude가 그 화면까지 열어 줍니다)
- [x] [사용자] 설정 화면에서 Claude가 알려 주는 값 입력 (빌드 명령은 비움, 배포 명령은 `npx wrangler deploy`) — **수업 자료에 다른 값이 있으면 수업 값이 우선**
- [x] [Claude] 배포가 끝나면 발급된 주소(`*.workers.dev`) 확인 → https://moa-board.yerihan.workers.dev (6개 파일 업로드)

> ⏸ **멈춤 5 — 배포 주소 확인**

---

## 5. 같이 쓰는지 확인

- [x] [Claude] 배포 주소에서 첫 화면·CSS·스크립트가 정상 로드되는지 확인 (`/DEPLOY.md`, `/supabase.sql`, `/.git/config` 등은 404로 비공개 확인)
- [ ] [사용자] **다른 기기(휴대폰 등)나 시크릿 창**에서 같은 주소를 열어, 내가 만든 보드 링크가 보이고 카드를 붙일 수 있는지 확인
- [ ] [Claude] 보드 주인만 카드를 지울 수 있는지 확인
- [x] [Claude] README에 배포 주소와 업데이트 방법 기록

> ⏸ **멈춤 6 — 완료**

---

## 업데이트 방법 (배포 후)

```powershell
git add .
git commit -m "변경 내용 설명"
git push origin main
```
GitHub에 푸시하면 Cloudflare가 자동으로 다시 배포합니다 (연결 설정을 한 경우).

## 문제 해결

| 증상 | 확인 |
|---|---|
| 배포 주소가 404 | `wrangler.jsonc`의 정적 파일 폴더 경로, 배포 로그 |
| 화면은 뜨는데 데이터가 안 보임 | Supabase URL/anon 키, RLS 규칙, 브라우저 콘솔 오류 |
| 가입이 안 됨 | Supabase Authentication의 이메일 로그인 / 이메일 확인 설정 |
| 사진이 안 올라감 | Storage 버킷 이름·공개 설정·용량 제한 |
| 키가 노출된 것 같음 | `service_role` 키가 코드에 있는지 확인, 있으면 Supabase에서 키 재발급 |

## 추가된 항목 (진행 중 기록)

- 이 대화에서 `supabase projects api-keys` 출력에 `service_role` 키가 한 번 노출됨(저장·커밋은 하지 않음). 안심이 안 되면 Supabase → Project Settings → API Keys 에서 재발급
- DB 비밀번호는 내 컴퓨터의 사용자 폴더 안 `.moa-board\db-password.txt` 에 저장(저장소 밖)
- Supabase Advisors 점검: 접근 규칙의 `auth.uid()`를 `(select auth.uid())`로 바꾸고 `boards.owner` 색인 추가로 성능 경고 4개+참고 1개 해결. 남은 경고 1개(유출 비밀번호 차단)는 Pro 플랜 전용이라 그대로 둠
- 사진은 이미 브라우저에서 작게 줄여(JPEG 70%) 저장하고 있어서 Supabase Storage 버킷은 만들지 않고 카드 테이블에 글자로 저장하기로 함 → [사용자] 할 일 1개 감소. 사진이 많아지면 나중에 Storage로 옮기기
- 보드·카드는 링크를 아는 사람 누구나 읽을 수 있고(`select using (true)`), 카드는 로그인 없이 붙일 수 있음. 보드 목록 API를 아는 사람은 모든 보드를 열람할 수 있다는 한계가 있음(수업용으로 허용)
