import { supabase } from './supabaseClient';

interface LoginLogData {
    userId: string;
    ipAddress?: string;
    userAgent?: string;
    deviceInfo?: any;
    location?: string;
    success?: boolean;
}

/**
 * 사용자 로그인 정보를 Supabase에 기록합니다
 */
export const logLogin = async (data: LoginLogData) => {
    try {
        const { error } = await supabase
            .from('login_logs')
            .insert({
                user_id: data.userId,
                ip_address: data.ipAddress || null,
                user_agent: data.userAgent || navigator.userAgent,
                device_info: data.deviceInfo || {
                    platform: navigator.platform,
                    language: navigator.language,
                    screen: `${window.screen.width}x${window.screen.height}`,
                    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                    cookieEnabled: navigator.cookieEnabled,
                    onLine: navigator.onLine
                },
                location: data.location || null,
                success: data.success ?? true
            });

        if (error) {
            console.error('Failed to log login:', error);
            return false;
        }

        return true;
    } catch (err) {
        console.error('Login logging error:', err);
        return false;
    }
};

/**
 * 클라이언트 IP 주소를 가져옵니다 (외부 API 사용)
 */
export const getClientIP = async (): Promise<string | null> => {
    try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip;
    } catch (error) {
        console.warn('Failed to get client IP:', error);
        return null;
    }
};

/**
 * 사용자의 로그인 기록을 조회합니다
 * @param userId 사용자 ID
 * @param limit 조회할 최대 개수 (기본: 10)
 */
export const getLoginHistory = async (userId: string, limit: number = 10) => {
    try {
        const { data, error } = await supabase
            .from('login_logs')
            .select('*')
            .eq('user_id', userId)
            .order('login_time', { ascending: false })
            .limit(limit);

        if (error) {
            console.error('Failed to fetch login history:', error);
            return [];
        }

        return data || [];
    } catch (err) {
        console.error('Login history fetch error:', err);
        return [];
    }
};

/**
 * 로그인 실패를 기록합니다
 */
export const logLoginFailure = async (email: string, reason?: string) => {
    try {
        // 실패 로그는 user_id 없이 기록 (별도 테이블이 필요할 수 있음)
        console.warn('Login failed for:', email, reason);

        // 필요하다면 별도의 failed_login_attempts 테이블에 기록
        // 현재는 콘솔에만 로그
    } catch (err) {
        console.error('Login failure logging error:', err);
    }
};
