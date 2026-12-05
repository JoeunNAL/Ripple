# Development Environment

- Node.js: 24.16.0
- npm: 11.13.0
<!-- - React Native: 0.81.5 -->
- Expo SDK: 58

# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Firebase Analytics

익명 이용 통계를 수집하여 다국어 지원 등 향후 개발 기획의 판단 자료로 활용합니다.

### 커스텀 이벤트

| 이벤트              | 기록 시점         | 파라미터                                |
| ------------------- | ----------------- | --------------------------------------- |
| `screen_view`       | 화면 진입 시      | 라우트 패턴만 기록 (예: `/edit/[date]`) |
| `daily_record_save` | 저장 기능 사용 시 | 없음                                    |
| `daily_record_edit` | 수정 기능 사용 시 | 없음                                    |

<!-- app_connection 자동 수집으로 대체 -->
<!-- | `app_connection`    | 루트 레이아웃 시작 시 1회 | 접속 시각, 물리 화면 크기(px), OS 및 버전, 기기 언어, 로케일 국가 코드(가능한 경우), 시간대 | -->

### 수집 범위

- **자동 수집(Firebase):** 앱 설치 식별자, 기기·앱 버전, IP 기반 대략적 국가/지역
- **수집하지 않음:** 하루 기록 데이터(기기 내 SQLite에만 저장), 계정 정보, GPS 위치(위치 권한 미요청)
- 국가 코드는 기기 로케일 기준이며, 이벤트는 사용자 계정·기록 데이터와 연결되지 않습니다.

### 규칙

- 기존 React Native Firebase app·analytics 플러그인으로 구성하며, 네이티브 설정 변경 후 앱을 다시 빌드합니다.
- 하루 기록 데이터, 날짜, ID는 이벤트 이름과 파라미터에 넣지 않습니다.
<!-- - `setUserId`는 설정하지 않습니다. 기기 화면 해상도는 `screen_resolution` 사용자 속성(user property)으로 설정합니다. -->
- 스토어 선언 기준: Analytics 목적, 사용자와 연결되지 않음, 추적(ATT) 미사용.
- 이벤트 변경 시 이 문서, 개인정보 처리방침, App Privacy, Data safety를 함께 갱신합니다.
- 광고 ID 수집은 비활성화를 유지하고, EU/EEA/영국 배포 시 동의 요건을 검토합니다.

### DebugView로 이벤트 확인

개발 빌드(`expo-dev-client`)에서 Firebase 콘솔 DebugView로 이벤트를 실시간 확인합니다. Expo Go는 사용할 수 없습니다.

**사용 순서**

1. 앱 실행 및 개발 서버 시작
   - 최초 또는 네이티브 설정 변경 시: `npx expo prebuild --clean` → `npx expo run:ios` / `run:android`
   - 그 외 (앱이 이미 설치된 경우): `npx expo start --dev-client`
   <!-- xcode 27 버전(device hub)일 때, 적용 : npx expo run:ios --device "iPhone 18 Pro" -->
2. 서버가 켜진 상태에서 새 터미널을 열고 디버그 모드로 앱 재실행: `npm run debugview:ios` / `npm run debugview:android`
   - 디버그 모드는 앱이 켜져 있는 동안만 유지됩니다. 앱을 완전히 종료했다가 다시 켰다면 `debugview:ios`(`package.json`에 정의됨)를 다시 실행합니다.
   - 실제 iPhone에서 `debugview:ios:device`를 사용할 경우 `.env.example`을 `.env.local`로 복사한 뒤 `IOS_DEVICE_ID`에 `xcrun devicectl list devices` 출력의 해당 기기 UDID를 입력합니다. `.env.local`은 Git에서 제외됩니다.
   <!-- 적용이 안된다면 서버 종료 후 "npx expo start --dev-client" 실행으로 재시도 -->
3. 앱에서 이벤트 발생 후 Firebase 콘솔 → Analytics → DebugView에서 기기 선택

## Firebase Crashlytics

앱이 죽지 않는 오류(비치명 오류)는 `src/utils/firebase-crashlytics.ts`의 `recordNonFatalError`로 기록합니다.

```ts
recordNonFatalError(error, 'user.load', 'database');
```

### 인자 규칙

이는 프로젝트 내 식별 규칙이며 Firebase의 필수 명명 규칙은 아닙니다.

| 인자        | 규칙                                                                                                                                                                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `error`     | `catch`에서 받은 원래 오류를 그대로 전달합니다.                                                                                                                                                                                          |
| `operation` | 기능 영역은 `CRASHLYTICS_OPERATIONS`의 상수를 사용하고, 점(`.`) 뒤는 `{동작}-{세부 구분}` 형식으로 문자열을 작성합니다. 최종 값은 `{영역}.{동작}-{세부 구분}` 형식입니다. 예: `daily-log.load-today`(일일 기록 조회의 오늘 데이터 범위). |
| `stage`     | `CRASHLYTICS_STAGES`에 정의된 상수를 사용합니다. 오류가 발생한 계층을 표시합니다.                                                                                                                                                        |

### 보고 기준 및 개인정보

- DB 초기화/열기/읽기/쓰기 실패, 핵심 기능의 예상 밖 실패처럼 조치가 필요한 오류만 기록합니다.
- 사용자 취소, 4xx 응답, 오프라인·일시적 네트워크 오류·타임아웃은 기록하지 않습니다. 5xx 응답은 기록합니다.
<!-- - 같은 오류를 여러 계층에서 중복 보고하지 않습니다. 오류를 처리하고 의미 있는 작업 문맥을 아는 경계에서 한 번 기록합니다. 오류를 상위로 다시 던질 때는 하위 계층에서 보고하지 않습니다. -->
- `operation`과 `stage`에는 상수로 정의된 식별자만 넣습니다. 일기 내용, 날짜, 사용자/기기 ID, 입력값, 인증 정보 등 개인 데이터나 동적 값은 넣지 않습니다.
- 웹에서는 보고를 건너뜁니다. 네이티브 설정을 변경하면 앱을 다시 빌드해야 합니다.
