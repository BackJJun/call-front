import { API_BASE_URL } from '../constants/api';
import { MailHistoryItem, MailHistoryListResponse, MailHistoryDetailResponse } from '../types';

const normalizeListResponse = (
  data: unknown,
  page: number,
  pageSize: number
): MailHistoryListResponse => {
  const base = {
    items: [] as MailHistoryItem[],
    total: 0,
    page,
    page_size: pageSize,
    total_pages: 1,
  };

  if (Array.isArray(data)) {
    const total = data.length;
    return {
      ...base,
      items: data as MailHistoryItem[],
      total,
      total_pages: total > 0 ? 1 : 0,
    };
  }

  if (!data || typeof data !== 'object') {
    return base;
  }

  const maybe = data as Record<string, unknown>;
  
  // data 필드 안에 실제 데이터가 있는 경우 처리
  const actualData = (maybe.data && typeof maybe.data === 'object') ? maybe.data as Record<string, unknown> : maybe;
  
  const itemsCandidate =
    (Array.isArray(actualData.items) && actualData.items) ||
    (Array.isArray(actualData.history) && actualData.history) ||
    (Array.isArray(actualData.results) && actualData.results) ||
    (Array.isArray(actualData.data) && actualData.data) ||
    [];

  const total =
    (typeof actualData.total === 'number' && actualData.total) ||
    (typeof actualData.count === 'number' && actualData.count) ||
    (typeof actualData.total_count === 'number' && actualData.total_count) ||
    itemsCandidate.length;

  const pageFromApi = typeof actualData.page === 'number' ? actualData.page : page;
  const pageSizeFromApi =
    (typeof actualData.page_size === 'number' && actualData.page_size) ||
    (typeof actualData.limit === 'number' && actualData.limit) ||
    (typeof actualData.per_page === 'number' && actualData.per_page) ||
    pageSize;

  const totalPages =
    (typeof actualData.total_pages === 'number' && actualData.total_pages) ||
    (typeof actualData.pages === 'number' && actualData.pages) ||
    (pageSizeFromApi > 0 ? Math.ceil(total / pageSizeFromApi) : 1);

  return {
    items: itemsCandidate as MailHistoryItem[],
    total,
    page: pageFromApi,
    page_size: pageSizeFromApi,
    total_pages: totalPages,
  };
};

export const getMailHistoryList = async (
  page: number = 1,
  pageSize: number = 20,
  receiverEmail?: string,
  subject?: string,
  agentName?: string
): Promise<MailHistoryListResponse> => {
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      page_size: pageSize.toString(),
    });

    if (agentName) {
      params.append('agent_name', agentName);
    }
    if (receiverEmail) {
      params.append('receiver_email', receiverEmail);
    }
    if (subject) {
      params.append('subject', subject);
    }

    const url = `${API_BASE_URL}/mail/history?${params.toString()}`;
    console.log('[mailHistoryApi] Request URL:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('getMailHistoryList error:', response.status, errorText);
      throw new Error(`Failed to fetch mail history list: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('[mailHistoryApi] Response data:', data);
    
    const normalized = normalizeListResponse(data, page, pageSize);
    console.log('[mailHistoryApi] Normalized data:', normalized);
    
    return normalized;
  } catch (error) {
    console.error('Error fetching mail history list:', error);
    throw error;
  }
};

export const getMailHistoryDetail = async (
  historyId: string | number
): Promise<MailHistoryDetailResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/mail/history/${historyId}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('getMailHistoryDetail error:', response.status, errorText);
      throw new Error(`Failed to fetch mail history detail: ${response.statusText}`);
    }

    const data = await response.json();
    if (data && typeof data === 'object' && 'content' in data) {
      return data as MailHistoryDetailResponse;
    }

    return { content: typeof data === 'string' ? data : '' };
  } catch (error) {
    console.error('Error fetching mail history detail:', error);
    throw error;
  }
};
