import { useMutation } from '@tanstack/react-query';
import { API_BASE_URL } from '../constants/api';

/**
 * Wyhil 채팅 메시지 전송 요청 인터페이스
 */
interface WyhilChatRequest {
  call_id: string;
  caller_number: string;
  receiver_number: string;
  message: string;
  call_start_time: string;
  call_duration_seconds: string;
  current_call_status: string;
  llm: string;
}

/**
 * Wyhil 채팅 메시지 전송 응답 인터페이스
 */
interface WyhilChatResponse {
  answer: string;
  response_time: number;
  llm_model: string;
  references_doc_id?: string;
}

/**
 * Wyhil 채팅 메시지 전송
 */
export const sendWyhilMessage = async (
  message: string,
  llm: string
): Promise<WyhilChatResponse> => {
  const requestBody: WyhilChatRequest = {
    call_id: '1234567890',
    caller_number: '+8210-1234-5678',
    receiver_number: '+822-1234-5678',
    message,
    call_start_time: '2025-02-07T10:30:15Z',
    call_duration_seconds: '120',
    current_call_status: 'active',
    llm,
  };

  // API_BASE_URL은 /api/v1을 포함하므로, /chat은 직접 base만 사용
  const baseUrl = API_BASE_URL.replace('/api/v1', '');
  const response = await fetch(`${baseUrl}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error('메시지 전송에 실패했습니다.');
  }

  return await response.json();
};

/**
 * Wyhil 채팅 메시지 전송 Mutation
 */
export const useSendWyhilMessageMutation = () => {
  return useMutation({
    mutationFn: ({ message, llm }: { message: string; llm: string }) =>
      sendWyhilMessage(message, llm),
    onError: (error) => {
      console.error('Wyhil 메시지 전송 실패:', error);
      throw error;
    },
  });
};

