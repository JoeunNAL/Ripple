<p align="center">
  <img src="./assets/images/splash-icon.png" alt="Ripple 앱 아이콘" width="250" />
</p>

<h1 align="center">Ripple (뤼플)</h1>

Ripple은 매일의 감정과 생활 지표를 간편하게 기록하고, 그 사이의 연결고리를 스스로 발견하도록 돕는 셀프 케어 기록 앱입니다.

<p align="center">
  <!-- <img src="./assets/images/splash-icon.png" alt="Ripple 앱 아이콘" width="250" /> -->
  <img src="./assets/images/readme/qr.png" alt="Ripple 다운로드 QR 코드" width="150" />
  <br />
  Ripple 다운로드 QR 코드
</p>

### 만든 이유

점점 예민해지던 시기에 저는 충분히 잔다고 생각했지만, 실제로 기록해 보니 최근 평균 수면 시간은 4~6시간이었습니다. 이처럼 스스로의 생각과 실제 기록은 다를 수 있기에, 그 차이를 눈으로 확인할 수 있으면 좋겠다고 생각했습니다.

감정에 영향을 주는 요인은 사람마다 다를 수 있습니다. Ripple은 감정과 생활 지표를 시각적으로 나란히 보여 주어, 나에게 영향을 주는 요인을 찾고 수면 시간처럼 스스로 조절할 수 있는 것부터 바꿔 볼 수 있도록 돕고자 만들었습니다.

### 지원환경

- 플랫폼: iOS
- 지원 OS: iOS 16.4 이상
- 지원 언어: 한국어

## 주요 기능

- 하루 5가지 기록 및 수정: 기분, 통제감, 목표 수행 만족도, 수면의 질, 취침·기상 시간(수면 시간 자동 계산)
- 오늘의 기록 진행률 확인
- 기분과 다른 항목들의 7일 흐름 비교
- 수면 및 평가 점수의 주간 추이 확인

<p align="center">
  <img src="./assets/images/readme/IMG_5534.PNG" alt="오늘의 기록 진행률 화면" width="220" />
  <img src="./assets/images/readme/IMG_5535.PNG" alt="오늘 기록 입력 화면" width="220" />
  <img src="./assets/images/readme/IMG_5536.PNG" alt="주간 분석 결과 화면" width="220" />
</p>

## ERD

```mermaid
erDiagram
    USER ||--o{ DEVICE : "소유"
    USER ||--o{ DAILY_LOG : "기록"
    DEVICE ||--o{ DAILY_LOG : "생성"
    METRIC ||--o{ DAILY_LOG : "분류"

    USER {
        text id PK "UUID"
        integer created_at "생성 시각 Unix"
        integer updated_at "수정 시각 Unix"
        integer deleted_at "삭제 시각, nullable"
        integer version "데이터 버전"
        integer is_anonymous "익명 여부 0 또는 1"
        integer is_synced "동기화 여부 0 또는 1"
        integer last_synced_at "마지막 동기화, nullable"
    }

    DEVICE {
        text id PK "기기 식별자"
        integer created_at "생성 시각 Unix"
        integer updated_at "수정 시각 Unix"
        text user_id FK "소유 사용자"
        text os_version "OS 버전"
        text device_model "기기 모델"
    }

    METRIC {
        integer id PK "자동 증가"
        integer created_at "생성 시각 Unix"
        integer updated_at "수정 시각 Unix"
        text name UK "metric 식별자"
        text value_format "입력 형식"
        integer version "데이터 버전"
        integer is_active "활성 여부 0 또는 1"
        text description "설명"
        text unit "단위"
    }

    DAILY_LOG {
        text id PK "UUID"
        integer created_at "생성 시각 Unix"
        integer updated_at "수정 시각 Unix"
        integer metric_id FK "측정 항목"
        text date "기록 날짜"
        text timezone "시간대"
        text value_string "문자열 값"
        integer value_numeric "숫자 값"
        text user_id FK "기록 사용자"
        text device_id FK "기록 기기"
        integer is_synced "동기화 여부 0 또는 1"
    }
```

### 테이블 제약 및 관계

- `DEVICE.user_id → USER.id`: 사용자 삭제 시 해당 기기 정보도 삭제됩니다.
- `DAILY_LOG.user_id → USER.id`: 사용자 삭제 시 사용자의 일일 기록이 모두 삭제됩니다.
- `DAILY_LOG.device_id → DEVICE.id`: 기기 삭제 시 해당 기기에 기록된 일일 기록이 모두 삭제됩니다.
- `DAILY_LOG.metric_id → METRIC.id`: 일일 기록은 하나의 측정 항목에 속합니다.
- `DAILY_LOG(user_id, date, metric_id)`는 복합 유일키이며, 같은 사용자의 같은 날짜에 같은 측정 항목은 한 번만 저장됩니다.
- `METRIC.name`은 유일값입니다.
- 현재 기본 제공 측정 항목은 기분, 수면의 질, 기상시간, 취침시간, 총 수면시간, 통제감, 목표 수행 만족도입니다.

## 환경 설정 가이드

### 필수 소프트웨어

- Node.js 24.16.0
- npm 11.13.0
- React Native 0.88.1
- Expo SDK 58

### 기술 스택

- TypeScript
- Expo Router를 이용한 파일 기반 라우팅
- Expo SQLite를 이용한 기기 내 기록 저장
- Firebase Analytics 및 Crashlytics

## 설치 및 실행

필요한 패키지를 설치합니다.

```bash
npm install
```

환경변수가 필요한 경우 `.env.example`을 참고해 `.env.local`에 설정합니다.

### iOS 시뮬레이터

처음 실행하거나 네이티브 설정을 변경한 경우 개발 빌드를 생성하고 시뮬레이터에서 실행합니다.

```bash
npx expo run:ios
```

개발 빌드가 이미 설치되어 있다면 개발 서버를 시작합니다.

```bash
npx expo start --dev-client
```

이 프로젝트는 Firebase 네이티브 모듈을 사용하므로 Expo Go에서는 실행할 수 없습니다. iOS 시뮬레이터에서 개발 빌드를 사용해 확인하세요.

## 배포 및 릴리스

EAS Build의 `production` 프로필로 빌드하고 제출합니다.

```bash
eas build --platform ios --profile production
eas submit --platform ios --latest
```

## 개발 규칙

<details>
<!-- 26.12.16(출시일)일부터 analytics 이벤트 집계 -->

<summary>Analytics · Crashlytics 규칙 펼치기</summary>

### Firebase Analytics

익명 이용 통계를 수집하여 다국어 지원 등 향후 개발 기획의 판단 자료로 활용합니다.

#### 커스텀 이벤트

| 이벤트              | 기록 시점         | 파라미터                                |
| ------------------- | ----------------- | --------------------------------------- |
| `screen_view`       | 화면 진입 시      | 라우트 패턴만 기록 (예: `/edit/[date]`) |
| `daily_record_save` | 저장 기능 사용 시 | 없음                                    |
| `daily_record_edit` | 수정 기능 사용 시 | 없음                                    |

<!-- app_connection 자동 수집으로 대체 -->
<!-- | `app_connection`    | 루트 레이아웃 시작 시 1회 | 접속 시각, 물리 화면 크기(px), OS 및 버전, 기기 언어, 로케일 국가 코드(가능한 경우), 시간대 | -->

#### 수집 범위

- **자동 수집(Firebase):** 앱 설치 식별자, 기기·앱 버전, IP 기반 대략적 국가/지역
- **오류 수집(Crashlytics):** 크래시 및 비치명 오류의 스택 트레이스, 기기·OS 정보, 설치 식별자
- **수집하지 않음:** 하루 기록 데이터(기기 내 SQLite에만 저장), 계정 정보, GPS 위치(위치 권한 미요청)
- 국가 코드는 기기 로케일 기준이며, 이벤트는 사용자 계정·기록 데이터와 연결되지 않습니다.

#### 규칙

- 기존 React Native Firebase app·analytics 플러그인으로 구성하며, 네이티브 설정 변경 후 앱을 다시 빌드합니다.
- 하루 기록 데이터, 날짜, ID는 이벤트 이름과 파라미터에 넣지 않습니다.
<!-- - `setUserId`는 설정하지 않습니다. 기기 화면 해상도는 `screen_resolution` 사용자 속성(user property)으로 설정합니다. -->
- 스토어 선언 기준: Analytics 목적, 사용자와 연결되지 않음, 추적(ATT) 미사용.
- 이벤트 변경 시 이 문서, 개인정보 처리방침, App Privacy, Data safety를 함께 갱신합니다.
- 광고 ID 수집은 비활성화를 유지하고, EU/EEA/영국 배포 시 동의 요건을 검토합니다.

#### DebugView로 이벤트 확인

개발 빌드(`expo-dev-client`)에서 Firebase 콘솔 DebugView로 이벤트를 실시간 확인합니다.

**사용 순서**

1. 앱 실행 및 개발 서버 시작
   - 최초 또는 네이티브 설정 변경 시: `npx expo prebuild --clean` → `npx expo run:ios`
   <!-- / `run:android` -->
   - 그 외 (앱이 이미 설치된 경우): `npx expo start --dev-client`
   <!-- xcode 27 버전(device hub)일 때, 적용 : npx expo run:ios --device "iPhone 18 Pro" -->
2. 서버가 켜진 상태에서 새 터미널을 열고 디버그 모드로 앱 재실행: `npm run debugview:ios`
   <!-- / `npm run debugview:android` -->
   - 디버그 모드는 앱이 켜져 있는 동안만 유지됩니다. 앱을 완전히 종료했다가 다시 켰다면 `debugview:ios`(`package.json`에 정의됨)를 다시 실행합니다.
   - 실제 iPhone에서 `debugview:ios:device`를 사용할 경우 `.env.example`을 `.env.local`로 복사한 뒤 `IOS_DEVICE_ID`에 `xcrun devicectl list devices` 출력의 해당 기기 UDID를 입력합니다. `.env.local`은 Git에서 제외됩니다.
   <!-- 적용이 안된다면 서버 종료 후 "npx expo start --dev-client" 실행으로 재시도 -->
3. 앱에서 이벤트 발생 후 Firebase 콘솔 → Analytics → DebugView에서 기기 선택

### Firebase Crashlytics

앱이 죽지 않는 오류(비치명 오류)는 `src/utils/firebase-crashlytics.ts`의 `recordNonFatalError`로 기록합니다.

```ts
recordNonFatalError(error, 'user.load', 'database');
```

#### 인자 규칙

이는 프로젝트 내 식별 규칙이며 Firebase의 필수 명명 규칙은 아닙니다.

| 인자        | 규칙                                                                                                                                                                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `error`     | `catch`에서 받은 원래 오류를 그대로 전달합니다.                                                                                                                                                                                          |
| `operation` | 기능 영역은 `CRASHLYTICS_OPERATIONS`의 상수를 사용하고, 점(`.`) 뒤는 `{동작}-{세부 구분}` 형식으로 문자열을 작성합니다. 최종 값은 `{영역}.{동작}-{세부 구분}` 형식입니다. 예: `daily-log.load-today`(일일 기록 조회의 오늘 데이터 범위). |
| `stage`     | `CRASHLYTICS_STAGES`에 정의된 상수를 사용합니다. 오류가 발생한 계층을 표시합니다.                                                                                                                                                        |

#### 보고 기준 및 개인정보

- DB 초기화/열기/읽기/쓰기 실패, 핵심 기능의 예상 밖 실패처럼 조치가 필요한 오류만 기록합니다.
- 사용자 취소, 4xx 응답, 오프라인·일시적 네트워크 오류·타임아웃은 기록하지 않습니다. 5xx 응답은 기록합니다.
- `operation`과 `stage`에는 상수로 정의된 식별자만 넣습니다. 일기 내용, 날짜, 사용자/기기 ID, 입력값, 인증 정보 등 개인 데이터나 동적 값은 넣지 않습니다.
- 웹에서는 보고를 건너뜁니다. 네이티브 설정을 변경하면 앱을 다시 빌드해야 합니다.

</details>
