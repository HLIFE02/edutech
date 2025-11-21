-- 로그인 로그 테이블 생성
CREATE TABLE IF NOT EXISTS login_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  login_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ip_address TEXT,
  user_agent TEXT,
  device_info JSONB,
  location TEXT,
  success BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 추가 (성능 향상)
CREATE INDEX IF NOT EXISTS idx_login_logs_user_id ON login_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_login_logs_login_time ON login_logs(login_time DESC);

-- RLS (Row Level Security) 설정
ALTER TABLE login_logs ENABLE ROW LEVEL SECURITY;

-- 기존 정책이 있다면 삭제
DROP POLICY IF EXISTS "Users can view own login logs" ON login_logs;
DROP POLICY IF EXISTS "Service role can do everything" ON login_logs;

-- 사용자는 자신의 로그만 조회 가능
CREATE POLICY "Users can view own login logs"
  ON login_logs FOR SELECT
  USING (auth.uid() = user_id);

-- 인증된 사용자는 자신의 로그를 생성 가능
CREATE POLICY "Users can insert own login logs"
  ON login_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 서비스 역할은 모든 작업 가능 (백업/관리용)
CREATE POLICY "Service role can do everything"
  ON login_logs FOR ALL
  TO service_role
  USING (true);

COMMENT ON TABLE login_logs IS '사용자 로그인 기록을 저장하는 테이블';
COMMENT ON COLUMN login_logs.user_id IS '로그인한 사용자 ID';
COMMENT ON COLUMN login_logs.login_time IS '로그인 시간';
COMMENT ON COLUMN login_logs.ip_address IS '클라이언트 IP 주소';
COMMENT ON COLUMN login_logs.user_agent IS '브라우저 User Agent';
COMMENT ON COLUMN login_logs.device_info IS '디바이스 정보 (JSON)';
COMMENT ON COLUMN login_logs.location IS '접속 위치 (선택적)';
COMMENT ON COLUMN login_logs.success IS '로그인 성공 여부';
