// Firebase 콘솔 → 프로젝트 설정 → 일반 → 내 앱(웹 앱)의 firebaseConfig 값을 그대로 붙여 넣으세요.
// 이 값은 공개되어도 괜찮은 '주소' 같은 정보예요. 데이터 보호는 firestore.rules가 맡아요.
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// 교사용 결과 모아보기(teacher.html)에 들어갈 수 있는 Google 계정 이메일.
// firestore.rules 안의 이메일 목록과 똑같이 맞춰 주세요.
export const TEACHER_EMAILS = ["teacher@example.com"];
