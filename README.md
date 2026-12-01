# AI 라이프 해커스 1차시 – 모둠 활동지 (Firebase 연동)

디지털새싹 「AI 라이프 해커스」 1차시 STEP 2 모둠 활동지 2종(‘AI 의사결정의 영향’, ‘+α AI 사회 문제 해결 사례 비교·분석’)입니다.
학생 모둠이 웹에서 활동지를 작성해 **제출**하면 선생님의 Firebase(Firestore)에 저장되고, 선생님은 **교사용 페이지**에서 모둠별 결과를 실시간으로 모아 볼 수 있습니다.

| 파일 | 하는 일 |
| --- | --- |
| `index.html` | 학생용 ‘AI 의사결정의 영향’ 활동지 (작성 · 제출 · PDF 저장) |
| `compare.html` | 학생용 ‘+α AI 사회 문제 해결 사례 비교·분석’ 활동지 (작성 · 제출 · PDF 저장) |
| `datasearch.html` | 학생용 2차시 ‘공공데이터 검색 실습’ 활동지 (작성 · 제출 · PDF 저장) |
| `teacher.html` | 교사용 결과 모아보기 (Google 로그인 · 위쪽에서 활동지 선택 · 실시간 목록 · 상세 보기 · CSV 내려받기 · 삭제) |
| `firebase-config.js` | Firebase 설정값과 교사 이메일 (**직접 채워야 함**) |
| `firestore.rules` | Firestore 보안 규칙 (**교사 이메일을 바꿔서 게시해야 함**) |
| `firebase.json` | Firebase CLI로 규칙·호스팅을 배포할 때 쓰는 설정 (선택) |

## 어떻게 저장되나요?

- 학생은 따로 회원가입 없이 **익명 로그인**으로 접속합니다. 기기(브라우저)와 수업 코드마다 활동지 1개가 `worksheets/{익명 사용자 ID}__{수업 코드}` 문서(사례 비교·분석은 `comparisons/…`, 데이터 검색 실습은 `datasearches/…`)로 저장되고, 다시 제출하면 덮어씁니다. 같은 기기를 다른 반이 이어서 써도 반마다 따로 저장됩니다.
- 학생은 **자기 기기의 활동지만** 읽고 쓸 수 있습니다. 다른 모둠의 답은 볼 수 없습니다.
- **교사 목록에 있는 Google 계정만** 모든 활동지를 읽고 삭제할 수 있습니다.
- 수업 코드(예: `3-1반`)로 반을 구분합니다. 교사용 페이지의 **학생용 링크 복사**를 쓰면 `index.html?class=3-1반`처럼 수업 코드가 미리 채워진 링크를 나눠 줄 수 있습니다. 링크로 열면 링크의 수업 코드가 항상 우선 적용되고, 그 기기에 다른 반의 활동지가 남아 있으면 새 활동지로 시작합니다.

## 설정 순서 (처음 한 번, 약 15분)

### 1. Firebase 프로젝트 만들기
1. [Firebase 콘솔](https://console.firebase.google.com/)에서 **프로젝트 추가** (예: `ai-impact-worksheet`). Google 애널리틱스는 꺼도 됩니다.
2. 프로젝트 개요의 **웹 앱 추가(`</>`)** → 앱 이름 입력 → 화면에 나오는 `firebaseConfig` 값을 복사합니다.
3. `firebase-config.js`의 `YOUR_...` 자리에 붙여 넣고, `TEACHER_EMAILS`를 선생님의 Google 계정 이메일로 바꿉니다.

### 2. 로그인 방법 켜기
1. **Authentication → 시작하기 → 로그인 방법**
2. **익명** 사용 설정 (학생용)
3. **Google** 사용 설정 (교사용)
4. **Authentication → 설정 → 승인된 도메인**에 GitHub Pages 주소(예: `내아이디.github.io`)를 추가합니다.

### 3. Firestore 데이터베이스 만들기
1. **Firestore Database → 데이터베이스 만들기** → **프로덕션 모드**, 위치는 `asia-northeast3 (서울)` 권장
2. **규칙** 탭에 `firestore.rules` 내용을 붙여 넣고, `teacher@example.com`을 선생님 이메일로 바꾼 뒤 **게시**합니다.

### 4. GitHub Pages로 공개하기
1. 이 저장소의 **Settings → Pages → Build and deployment**에서 Source를 **Deploy from a branch**, 브랜치를 `main`, 폴더를 `/ (root)`로 저장합니다.
2. 1~2분 뒤 아래 주소로 접속합니다.
   - 학생용: `https://내아이디.github.io/저장소이름/`
   - 교사용: `https://내아이디.github.io/저장소이름/teacher.html`

> Firebase Hosting을 쓰고 싶다면 Firebase CLI에서 `firebase deploy --only firestore:rules,hosting`으로 규칙과 사이트를 함께 올릴 수도 있습니다.

## 수업에서 쓰는 방법

1. 교사용 페이지에 Google 계정으로 로그인합니다.
2. 수업 코드를 정해(예: `3-1반`) 학생용 링크를 나눠 줍니다. 처음에는 제출된 코드가 없으므로 학생용 주소 뒤에 `?class=3-1반`을 직접 붙여 나눠 주면 됩니다.
3. 모둠마다 기기 한 대로 활동지를 작성하고 **제출하기**를 누릅니다. 고친 뒤 다시 제출하면 덮어씁니다.
4. 교사용 페이지에서 제출 현황·결론 분포를 실시간으로 보고, 모둠을 눌러 답을 자세히 읽습니다.
5. 필요하면 **CSV 내려받기**로 엑셀에서 정리하고, 수업이 끝나면 결과를 삭제합니다.

## 개인정보 안내

- 학생 개인정보를 줄이기 위해 **모둠원 칸에는 실명 대신 번호나 별명**을 쓰도록 안내하는 것을 권장합니다.
- 수업이 끝나면 교사용 페이지에서 활동지를 삭제하거나, Firestore 콘솔에서 `worksheets` 컬렉션을 정리해 주세요.
- `firebase-config.js`의 값은 공개되어도 괜찮은 접속 정보입니다. 데이터 보호는 `firestore.rules`가 담당하므로 규칙을 꼭 게시해 주세요.
