import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../services/supabaseClient';
import { signIn, signUp, signOut, signInAnonymously } from '../services/supabaseService';
import { logLogin, getClientIP } from '../services/loginLogger';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 현재 세션 확인
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // 인증 상태 변경 감지
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);

      // 로그인 성공 시 로그 기록
      if (event === 'SIGNED_IN' && session?.user) {
        try {
          // IP 주소 가져오기 (비동기, 실패해도 계속 진행)
          const ipAddress = await getClientIP();

          // 로그인 정보 기록
          await logLogin({
            userId: session.user.id,
            ipAddress: ipAddress || undefined,
            success: true
          });

          console.log('Login logged successfully for user:', session.user.email);
        } catch (error) {
          console.error('Failed to log login:', error);
          // 로깅 실패해도 로그인은 계속 진행
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    signInAnonymously,
  };
};
