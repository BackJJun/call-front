import { API_BASE_URL } from '../constants/api';
import { CallSession, CallQAHistory, ConsultationResponse } from '../types';

/**
 * 통화 세션 목록 조회
 */
export const getCallSessions = async (): Promise<CallSession[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/call-sessions`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch call sessions: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching call sessions:', error);
    throw error;
  }
};

/**
 * 특정 통화 세션 조회
 */
export const getCallSession = async (callId: string): Promise<CallSession> => {
  try {
    const response = await fetch(`${API_BASE_URL}/call-sessions/${callId}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch call session: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching call session:', error);
    throw error;
  }
};

/**
 * 통화 세션의 Q&A 내역 조회
 */
export const getCallQAHistory = async (callId: string): Promise<CallQAHistory[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/web_chat/call_history/${callId}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Q&A history: ${response.statusText}`);
    }

    const data = await response.json();
    // API 응답 구조가 배열이 아닐 경우(예: 객체 내부에 리스트 포함)를 대비해 처리
    if (Array.isArray(data)) {
        return data;
    } else if (data && Array.isArray(data.history)) {
        return data.history;
    } else if (data && Array.isArray(data.items)) {
        return data.items;
    } else if (data && Array.isArray(data.messages)) { // messages 필드일 수도 있음
        return data.messages;
    }
    
    // 배열이 아니고 알려진 필드도 없으면 data 자체를 배열로 감싸거나 빈 배열 반환 (문맥상 data가 단일 객체일 수 있음)
    // 하지만 이 함수는 CallQAHistory[]를 반환해야 하므로, 불확실할 경우 빈 배열 또는 data가 객체면 배열로 wrapping 시도?
    // 일단 data를 반환하되 타입 단언을 사용하거나, 위에서 대부분 걸러지길 기대.
    return data;
  } catch (error) {
    console.error('Error fetching Q&A history:', error);
    throw error;
  }
};

/**
 * 새로운 질문 전송
 */
export const sendQuestion = async (
  callId: string,
  question: string,
  model: string
): Promise<{ answer: string; response_time: number }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/call-sessions/${callId}/ask`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question,
        model,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to send question: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error sending question:', error);
    throw error;
  }
};

/**
 * 상담 내역 목록 조회 (페이징 포함)
 */
export const getConsultations = async (page: number = 1): Promise<ConsultationResponse> => {
  try {
    
    const response = await fetch(`${API_BASE_URL}/web_chat/call_history?page=${page}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('getConsultations 에러:', response.status, errorText);
      throw new Error(`Failed to fetch consultations: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching consultations:', error);
    throw error;
  }
};

