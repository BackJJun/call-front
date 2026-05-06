import { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../chat/ChatMessage';
import { LoadingDots } from '../chat/LoadingDots';
import { useLanguage, useDocument } from '../../hooks';
import { sendChatMessage, createSession } from '../../api/chatApi';
import toast from 'react-hot-toast';
import './DocumentChatPreview.css';

interface ChatMessageData {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: string;
}

export const DocumentChatPreview = () => {
  const { formatTime, language } = useLanguage();
  const { selectedDocument } = useDocument();
  const [messages, setMessages] = useState<ChatMessageData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [streamingMessage, setStreamingMessage] = useState<string>('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const streamingContentRef = useRef<string>(''); // 실제 누적된 내용을 저장
  const sessionCreatedRef = useRef<boolean>(false); // 세션 생성 여부 추적
  const streamingStartTimeRef = useRef<string>(''); // 스트리밍 시작 시간 저장

  // 세션 생성 (컴포넌트 마운트 시 - 프론트엔드에서 직접 생성)
  useEffect(() => {
    // 이미 세션이 생성되었으면 다시 생성하지 않음 (Strict Mode 대응)
    if (sessionCreatedRef.current) {
      return;
    }
    
    const newSessionId = createSession();
    setSessionId(newSessionId);
    sessionCreatedRef.current = true;
    
    // 컴포넌트 언마운트 시 세션 정리
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      // sessionCreatedRef.current는 리셋하지 않음 (Strict Mode 대응)
    };
  }, []); // 마운트 시 한 번만 실행

  useEffect(() => {
    // 언어가 변경되면 초기 메시지를 해당 언어로 재설정
    const currentTime = new Date().toISOString();
    
    const greetings = {
      ko: '안녕하세요 콜보트입니다',
      ja: 'こんにちは、CallBotoです',
    };
    
    const instructions = {
      ko: '업로드하신 문서의 내용에 대해 질문해주시면 대답해드립니다. 어떤 부분이 궁금하신가요?',
      ja: 'アップロードされた文書の内容について質問していただければ、回答させていただきます。どの部分が気になりますか？',
    };
    
    const initMessages: ChatMessageData[] = [
      {
        id: '1',
        type: 'bot',
        content: greetings[language as keyof typeof greetings] || greetings.ko,
        timestamp: formatTime(currentTime),
      },
      {
        id: '2',
        type: 'bot',
        content: instructions[language as keyof typeof instructions] || instructions.ko,
        timestamp: formatTime(currentTime),
      },
    ];

    setMessages(initMessages);
    setIsLoading(false);
    setStreamingMessage('');
    streamingContentRef.current = '';
    streamingStartTimeRef.current = '';

    // 컴포넌트 언마운트 시 진행 중인 스트림 중단
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      streamingContentRef.current = '';
      streamingStartTimeRef.current = '';
    };
  }, [formatTime, language]);

  const handleSendMessage = () => {
    if (!inputValue.trim() || isLoading) return;

    // 세션 ID가 없으면 메시지 전송 불가
    if (!sessionId) {
      const errorMessages = {
        ko: '세션이 생성되지 않았습니다. 잠시 후 다시 시도해주세요.',
        ja: 'セッションが作成されていません。しばらくしてからもう一度お試しください。',
      };
      toast.error(errorMessages[language as keyof typeof errorMessages] || errorMessages.ko);
      return;
    }

    const userMessageContent = inputValue.trim();
    const currentTime = new Date().toISOString();
    const userMessage: ChatMessageData = {
      id: Date.now().toString(),
      type: 'user',
      content: userMessageContent,
      timestamp: formatTime(currentTime),
    };

    // 사용자 메시지 추가
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setStreamingMessage(''); // 스트리밍 메시지 초기화
    streamingContentRef.current = ''; // ref도 초기화
    streamingStartTimeRef.current = formatTime(new Date().toISOString()); // 스트리밍 시작 시간 저장

    // 실제 API 호출 (메시지, 언어, 세션 ID 전송)
    abortControllerRef.current = sendChatMessage(
      userMessageContent,
      language,
      sessionId,
      {
        onMessage: (messageChunk: string) => {
          // ref에 누적
          streamingContentRef.current += messageChunk;
          // 화면에 표시하기 위해 state도 업데이트
          setStreamingMessage(streamingContentRef.current);
        },
        onComplete: () => {
          // 스트리밍 완료 - ref에 저장된 최종 메시지를 messages에 추가
          const finalContent = streamingContentRef.current;
          
          const botMessage: ChatMessageData = {
            id: (Date.now() + 1).toString(),
            type: 'bot',
            content: finalContent,
            timestamp: formatTime(new Date().toISOString()),
          };
          
          setMessages(prev => [...prev, botMessage]);
          setIsLoading(false);
          abortControllerRef.current = null;
          
          // 다음 렌더 사이클에서 스트리밍 메시지 제거 (깜빡임 방지)
          setTimeout(() => {
            setStreamingMessage('');
            streamingContentRef.current = '';
            streamingStartTimeRef.current = '';
          }, 0);
        },
        onError: (error) => {
          console.error('Chat error:', error);
          
          // 에러 메시지 표시 (언어에 따라 다르게)
          const errorMessages = {
            ko: '죄송합니다. 응답을 생성하는 중 오류가 발생했습니다.',
            ja: '申し訳ございません。応答の生成中にエラーが発生しました。',
          };
          
          const errorMessage: ChatMessageData = {
            id: (Date.now() + 1).toString(),
            type: 'bot',
            content: errorMessages[language as keyof typeof errorMessages] || errorMessages.ko,
            timestamp: formatTime(new Date().toISOString()),
          };
          
          setMessages(prev => [...prev, errorMessage]);
          setStreamingMessage('');
          streamingContentRef.current = '';
          streamingStartTimeRef.current = '';
          setIsLoading(false);
          abortControllerRef.current = null;
        },
      },
      selectedDocument?.id
    );
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // 메시지가 추가되거나 스트리밍 중일 때 스크롤을 맨 아래로
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingMessage]);

  const today = new Date();
  const dateOptions: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  const formattedDate = today.toLocaleDateString(language === 'ko' ? 'ko-KR' : 'ja-JP', dateOptions);

  return (
    <div className="document-chat-preview">
      <div className="document-chat-preview__messages">
        <div className="chat-date-separator">
          <span>{formattedDate}</span>
        </div>
        

        {messages.map((message, index) => {
          const prevMessage = index > 0 ? messages[index - 1] : null;
          const nextMessage = index < messages.length - 1 ? messages[index + 1] : null;
          
          // 첫 번째 메시지이거나 이전 메시지와 타입이 다르면 로고 표시
          const showAvatar = !prevMessage || prevMessage.type !== message.type;
          
          // 마지막 메시지이거나 다음 메시지와 타입이 다르면 시간 표시
          const showTimestamp = !nextMessage || nextMessage.type !== message.type;
          
          return (
            <ChatMessage
              key={message.id}
              type={message.type}
              timestamp={showTimestamp ? message.timestamp : undefined}
              showAvatar={showAvatar}
            >
              {message.content}
            </ChatMessage>
          );
        })}
        
        {/* 스트리밍 중인 메시지 표시 */}
        {streamingMessage && (
          <ChatMessage
            key="streaming"
            type="bot"
            timestamp={streamingStartTimeRef.current}
            showAvatar={messages.length === 0 || messages[messages.length - 1]?.type !== 'bot'}
          >
            {streamingMessage}
          </ChatMessage>
        )}
        
        {/* 로딩 중이지만 아직 메시지가 없을 때만 로딩 표시 */}
        {isLoading && !streamingMessage && (
          <ChatMessage type="bot" showAvatar={true}>
            <LoadingDots />
          </ChatMessage>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="document-chat-preview__input-area">
        <div className="document-chat-preview__input-wrapper">
          <input 
            type="text" 
            placeholder={
              language === 'ja' 
                ? '登録された文書の内容に基づいて、気になる点をお知らせします。'
                : '등록하신 문서 내용을 기반으로 궁금한 점을 알려드립니다.'
            }
            className="document-chat-preview__input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button 
            className="document-chat-preview__send-button"
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2 10L18 2L10 18L8 11L2 10Z" fill="white" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>{language === 'ja' ? '送信' : '전송'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

