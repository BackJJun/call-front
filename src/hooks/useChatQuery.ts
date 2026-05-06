// Note: sendChatMessage는 SSE 스트리밍을 사용하므로 useMutation과 호환되지 않습니다.
// 이 hook은 현재 사용되지 않으며, DocumentChatPreview에서는 sendChatMessage를 직접 사용합니다.
// 향후 필요시 래퍼 함수를 만들어서 타입을 맞춰야 합니다.

// import { useMutation } from '@tanstack/react-query';
// import { sendChatMessage } from '../api/chatApi';

/**
 * 채팅 메시지 전송 Mutation
 * @deprecated sendChatMessage는 SSE 스트리밍을 사용하므로 useMutation과 호환되지 않습니다.
 * DocumentChatPreview에서 sendChatMessage를 직접 사용하세요.
 */
export const useSendChatMutation = () => {
  // 이 hook은 현재 사용되지 않습니다.
  // sendChatMessage는 (docId: string, message: string, callbacks: ChatEventCallback) => AbortController
  // 형태이므로 useMutation의 mutationFn과 타입이 맞지 않습니다.
  throw new Error('useSendChatMutation is deprecated. Use sendChatMessage directly from chatApi.');
};

