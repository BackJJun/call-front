import { LogListResponse } from '../types/logs';
import { API_BASE_URL, API_ENDPOINTS } from '../constants';

/**
 * 로그 목록 조회
 * @param page - 페이지 번호
 * @param pageSize - 페이지 사이즈
 */
export const fetchLogs = async (
    page: number = 1,
    pageSize: number = 20
): Promise<LogListResponse> => {
    try {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('page_size', pageSize.toString());

        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.LOGS_LIST}?${params.toString()}`, {
            credentials: 'include',
        });

        if (!response.ok) {
            throw new Error('로그 목록을 가져오는데 실패했습니다');
        }

        const data: LogListResponse = await response.json();
        return data;
    } catch (error) {
        console.error('fetchLogs error:', error);
        throw error;
    }
};
