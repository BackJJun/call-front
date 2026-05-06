/**
 * API 에러 핸들링 유틸리티
 * 401 에러 발생 시 자동으로 로그아웃 처리
 */

let logoutCallback: (() => void) | null = null;

export const setLogoutCallback = (callback: () => void) => {
  logoutCallback = callback;
};

export const handleApiError = async (response: Response) => {
  if (response.status === 401) {
    console.error('[API] 401 Unauthorized - Token expired or invalid');
    
    // 로그아웃 처리
    if (logoutCallback) {
      logoutCallback();
    }
    
    // 로그인 페이지로 리다이렉트
    window.location.href = '/login';
  }
  
  return response;
};

/**
 * fetch wrapper with automatic 401 handling
 */
export const fetchWithAuth = async (
  url: string,
  options: RequestInit = {}
): Promise<Response> => {
  try {
    const response = await fetch(url, options);
    
    // 401 에러 체크
    if (response.status === 401) {
      await handleApiError(response);
    }
    
    return response;
  } catch (error) {
    console.error('[API] Network error:', error);
    throw error;
  }
};
