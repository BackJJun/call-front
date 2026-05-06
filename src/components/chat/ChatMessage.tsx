import { ReactNode } from 'react';
import { MarkdownRenderer } from './MarkdownRenderer';
import './ChatMessage.css';

export type ChatMessageType = 'user' | 'bot';

interface ChatMessageProps {
  type: ChatMessageType;
  children: ReactNode;
  timestamp?: string;
  showAvatar?: boolean;
}

export const ChatMessage = ({ 
  type, 
  children, 
  timestamp,
  showAvatar = true 
}: ChatMessageProps) => {
  // 문자열인 경우에만 마크다운 렌더링
  const isString = typeof children === 'string';
  const shouldRenderMarkdown = isString && type === 'bot';

  if (type === 'bot') {
    return (
      <div className="chat-msg-bot">
        {showAvatar && (
          <div className="chat-msg-bot__header">
            <img 
              src="/callboto_chat_logo.png" 
              alt="CALLBOTO" 
              className="chat-msg-bot__logo" 
            />
          </div>
        )}
        <div className={`chat-msg-bot__content ${!showAvatar ? 'no-avatar' : ''}`}>
          <div className="chat-msg-bot__bubble">
            {shouldRenderMarkdown ? (
              <MarkdownRenderer content={children as string} />
            ) : (
              children
            )}
          </div>
          {timestamp && (
            <span className="chat-msg-bot__time">
              {timestamp}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="chat-msg-user">
      <div className="chat-msg-user__content">
        {timestamp && (
          <span className="chat-msg-user__time">
            {timestamp}
          </span>
        )}
        <div className="chat-msg-user__bubble">
          {children}
        </div>
      </div>
    </div>
  );
};

