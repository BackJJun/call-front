import { ChatStreamResponse, ChatEventCallback } from '../types';
import { API_BASE_URL, API_ENDPOINTS } from '../constants';

/**
 * 새로운 세션 ID 생성 (프론트엔드에서 직접 생성)
 * @returns 생성된 세션 ID
 */
export const createSession = (): string => {
  // UUID v4 형식으로 세션 ID 생성
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

/**
 * 채팅 메시지 전송 (SSE 스트리밍)
 * @param message - 사용자 메시지
 * @param language - 선택된 언어 (ko 또는 ja)
 * @param sessionId - 세션 ID
 * @param callbacks - 이벤트 콜백 함수들
 * @returns AbortController (스트림 취소용)
 */
export const sendChatMessage = (
  message: string,
  language: string,
  sessionId: string,
  callbacks: ChatEventCallback,
  documentId?: string
): AbortController => {
  const abortController = new AbortController();

  const requestBody = {
    message: message,
    language: language,
    session_id: sessionId,
    ...(documentId && { document_id: documentId }),
  };

  fetch(`${API_BASE_URL}${API_ENDPOINTS.WEB_CHAT}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream',
    },
    body: JSON.stringify(requestBody),
    signal: abortController.signal,
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('ReadableStream not supported in this browser');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      const readStream = (): void => {
        reader
          .read()
          .then(({ done, value }) => {
            if (done) {
              if (callbacks.onComplete) {
                callbacks.onComplete();
              }
              return;
            }

            // 디코딩된 청크를 버퍼에 추가
            buffer += decoder.decode(value, { stream: true });

            // SSE 형식으로 파싱 (data: 로 시작하는 줄 찾기)
            const lines = buffer.split('\n');
            buffer = lines.pop() || ''; // 마지막 불완전한 줄은 버퍼에 보관

            for (const line of lines) {
              const trimmedLine = line.trim();
              if (trimmedLine.startsWith('data: ')) {
                try {
                  const jsonData = trimmedLine.substring(6); // "data: " 제거
                  const data: ChatStreamResponse = JSON.parse(jsonData);

                  // 메시지 콜백 호출
                  callbacks.onMessage(data.message);

                  // call_end가 "true"이면 완료
                  if (data.call_end === 'true') {
                    if (callbacks.onComplete) {
                      callbacks.onComplete();
                    }
                    return;
                  }
                } catch (error) {
                  console.error('Failed to parse SSE data:', error);
                  console.error('Raw data:', trimmedLine);
                }
              }
            }

            // 다음 청크 읽기
            readStream();
          })
          .catch((error) => {
            if (callbacks.onError) {
              callbacks.onError(error);
            }
          });
      };

      readStream();
    })
    .catch((error) => {
      if (callbacks.onError) {
        callbacks.onError(error);
      }
    });

  return abortController;
};

