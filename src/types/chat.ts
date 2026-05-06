// 채팅 관련 타입 정의

// 채팅 스트리밍 응답
export interface ChatStreamResponse {
  message: string;
  call_end: string; // "true" | "false"
  call_switch: string; // "true" | "false"
}

// 채팅 이벤트 콜백
export interface ChatEventCallback {
  onMessage: (message: string) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

