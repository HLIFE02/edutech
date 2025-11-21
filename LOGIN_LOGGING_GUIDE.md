# 로그인 정보 기록 시스템 설정 가이드

## 📋 개요

사용자의 로그인 정보를 Supabase에 자동으로 기록하는 시스템입니다.

### 기록되는 정보
- 로그인 시간
- IP 주소
- User Agent (브라우저 정보)
- 디바이스 정보 (플랫폼, 언어, 화면 해상도 등)
- 로그인 성공 여부

---

## 🚀 설정 방법

### Step 1: Supabase에서 SQL 실행

1. [Supabase Dashboard](https://supabase.com/dashboard)에 로그인
2. 프로젝트 선택
3. 왼쪽 메뉴에서 **SQL Editor** 클릭
4. **New Query** 클릭
5. `supabase_login_logs_setup.sql` 파일의 내용을 복사하여 붙여넣기
6. **Run** 버튼 클릭하여 실행

이렇게 하면 `login_logs` 테이블이 생성됩니다.

### Step 2: 코드 확인

다음 파일들이 이미 생성/수정되었습니다:

#### 생성된 파일
- ✅ `src/services/loginLogger.ts` - 로그인 기록 함수들
- ✅ `supabase_login_logs_setup.sql` - Supabase SQL 스크립트

#### 수정된 파일
- ✅ `src/services/supabaseClient.ts` - `login_logs` 테이블 타입 추가
- ✅ `src/hooks/useAuth.ts` - 로그인 시 자동 기록 로직 추가

### Step 3: 테스트

1. 앱 실행: `npm run dev`
2. 로그인 수행
3. 개발자 도구 콘솔에서 확인: `"Login logged successfully for user: [email]"` 메시지 확인
4. Supabase Dashboard → Table Editor → `login_logs` 테이블에서 데이터 확인

---

## 📊 데이터 구조

### login_logs 테이블

| 컬럼명 | 타입 | 설명 |
|--------|------|------|
| id | UUID | 고유 ID (자동 생성) |
| user_id | UUID | 사용자 ID (auth.users 참조) |
| login_time | TIMESTAMP | 로그인 시간 |
| ip_address | TEXT | 클라이언트 IP 주소 |
| user_agent | TEXT | 브라우저 User Agent |
| device_info | JSONB | 디바이스 상세 정보 |
| location | TEXT | 접속 위치 (옵션) |
| success | BOOLEAN | 로그인 성공 여부 |
| created_at | TIMESTAMP | 레코드 생성 시간 |

### device_info 예시

```json
{
  "platform": "Win32",
  "language": "ko-KR",
  "screen": "1920x1080",
  "timezone": "Asia/Seoul",
  "cookieEnabled": true,
  "onLine": true
}
```

---

## 💡 사용 가능한 함수

### 1. logLogin
로그인 정보를 기록합니다.

```typescript
import { logLogin } from './services/loginLogger';

await logLogin({
  userId: 'user-uuid',
  ipAddress: '123.456.789.0',
  success: true
});
```

### 2. getClientIP
클라이언트 IP 주소를 가져옵니다.

```typescript
import { getClientIP } from './services/loginLogger';

const ip = await getClientIP();
console.log('Your IP:', ip);
```

### 3. getLoginHistory
사용자의 로그인 기록을 조회합니다.

```typescript
import { getLoginHistory } from './services/loginLogger';

const history = await getLoginHistory('user-uuid', 10);
console.log('Recent logins:', history);
```

---

## 🔒 보안 및 RLS (Row Level Security)

### 설정된 보안 정책:

1. **사용자 조회 권한**: 사용자는 자신의 로그인 기록만 조회 가능
2. **사용자 입력 권한**: 인증된 사용자는 자신의 로그만 생성 가능
3. **서비스 역할 권한**: 서비스 역할은 모든 작업 가능 (관리용)

### RLS 정책 확인:
Supabase Dashboard → Authentication → Policies → `login_logs` 테이블

---

## 📈 로그인 기록 활용 예시

### 1. 대시보드에 최근 로그인 표시

```typescript
import { getLoginHistory } from './services/loginLogger';

const RecentLogins = ({ userId }: { userId: string }) => {
  const [logins, setLogins] = useState([]);

  useEffect(() => {
    getLoginHistory(userId, 5).then(setLogins);
  }, [userId]);

  return (
    <div>
      <h3>최근 로그인</h3>
      {logins.map(log => (
        <div key={log.id}>
          {new Date(log.login_time).toLocaleString()} - {log.ip_address}
        </div>
      ))}
    </div>
  );
};
```

### 2. 보안 알림 (의심스러운 로그인 감지)

```typescript
// 다른 IP나 위치에서 로그인 시 알림
const checkSuspiciousLogin = async (userId: string, currentIP: string) => {
  const history = await getLoginHistory(userId, 5);
  const lastIP = history[1]?.ip_address; // 이전 로그인 IP
  
  if (lastIP && lastIP !== currentIP) {
    alert('새로운 위치에서 로그인되었습니다!');
  }
};
```

---

## 🛠️ 트러블슈팅

### 문제: 로그인 기록이 저장되지 않음

**해결 방법:**
1. Supabase SQL이 정상 실행되었는지 확인
2. `.env` 파일에 `VITE_SUPABASE_URL`과 `VITE_SUPABASE_ANON_KEY` 확인
3. 브라우저 콘솔에서 에러 메시지 확인
4. Supabase Dashboard → Table Editor에서 `login_logs` 테이블 존재 확인

### 문제: IP 주소가 null로 저장됨

**원인:** `api.ipify.org` API 호출 실패

**해결 방법:**
- 네트워크 연결 확인
- 방화벽 설정 확인
- IP 주소 없이도 로그인은 정상 작동합니다

---

## 📝 추가 개선 사항

### 1. 로그인 실패 기록 테이블

```sql
CREATE TABLE failed_login_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  ip_address TEXT,
  reason TEXT,
  attempt_time TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. 위치 정보 추가

```typescript
// IP 기반 위치 정보 가져오기
const getLocation = async (ip: string) => {
  const response = await fetch(`https://ipapi.co/${ip}/json/`);
  return await response.json();
};
```

---

## ✅ 체크리스트

설정 완료 확인:

- [ ] Supabase에서 SQL 스크립트 실행
- [ ] `login_logs` 테이블 생성 확인
- [ ] 앱에서 로그인 테스트
- [ ] Supabase 테이블에 데이터 저장 확인
- [ ] 콘솔에서 성공 메시지 확인

모든 체크리스트가 완료되면 로그인 정보 기록 시스템이 정상 작동합니다! 🎉
