import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Header } from '../components/layout/Header';
import { MarkdownRenderer } from '../components/chat/MarkdownRenderer';
import { useSendWyhilMessageMutation } from '../hooks';
import { ConsultationItem } from '../types';
import { getConsultations } from '../api/consultationApi';
import toast from 'react-hot-toast';
import './WyhilPage.css';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  response_time?: number;
}

const MODELS = [
  { value: 'gemini2.5pro', label: 'Gemini 2.5 Pro' },
  { value: 'gemini2.5flash', label: 'Gemini 2.5 Flash' },
  { value: 'gemini-flash-light', label: 'Gemini Flash Light' },
  { value: 'gpt-4o', label: 'GPT-4o' },
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini' },
];

export const WyhilPage = () => {
  const [selectedItem, setSelectedItem] = useState<ConsultationItem | null>(null);
  const [selectedModel, setSelectedModel] = useState(MODELS[0].value);
  const [message, setMessage] = useState('');
  const [, setMessages] = useState<ChatMessage[]>([]);
  const [currentPage] = useState(1);
  
  const sendMessageMutation = useSendWyhilMessageMutation();

  // 상담 내역 조회 - 30초마다 자동 리프레시
  const { data, isLoading } = useQuery({
    queryKey: ['wyhil-consultations', currentPage],
    queryFn: () => getConsultations(currentPage),
    refetchInterval: 30000,
    staleTime: 25000,
  });

  const consultations = data?.items || [];

  const handleItemClick = (item: ConsultationItem) => {
    setSelectedItem(item);
    // 메시지 초기화 (새로운 채팅 시작)
    setMessages([]);
  };

  const handleSendMessage = async () => {
    if (!message.trim() || sendMessageMutation.isPending) return;

    const userMessage = message;
    setMessage('');
    
    // 사용자 메시지 추가
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);

    try {
      const response = await sendMessageMutation.mutateAsync({
        message: userMessage,
        llm: selectedModel,
      });

      // 응답 메시지 추가
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: response.answer,
          response_time: response.response_time,
        },
      ]);
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('메시지 전송에 실패했습니다.');
      // 에러 시 사용자 메시지 제거
      setMessages((prev) => prev.slice(0, -1));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="wyhil-page">
      <Header />
      <div className="wyhil-page__content">
        {/* 좌측: 상담 내역 */}
        <aside className="wyhil-page__sidebar">
          <div className="wyhil-page__sidebar-header">
            <h2 className="wyhil-page__sidebar-title">상담 내역</h2>
            <p className="wyhil-page__sidebar-subtitle">
              {isLoading ? '로딩 중...' : `${consultations.length}개의 상담`}
            </p>
          </div>

          {/* 새 채팅 버튼 */}
          <div className="wyhil-page__new-chat-button-container">
            <button
              className="wyhil-page__new-chat-button"
              onClick={() => setSelectedItem(null)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12h14"></path>
              </svg>
              새 채팅
            </button>
          </div>

          <div className="wyhil-page__session-list">
            {consultations.length === 0 ? (
              <div className="wyhil-page__empty">
                <p>상담 내역이 없습니다.</p>
              </div>
            ) : (
              consultations.map((item) => (
                <div
                  key={item.id}
                  className={`wyhil-page__session-item ${
                    selectedItem?.id === item.id ? 'active' : ''
                  }`}
                  onClick={() => handleItemClick(item)}
                >
                  <div className="wyhil-page__session-info">
                    <div className="wyhil-page__session-number">{item.receiver_number}</div>
                    <div className="wyhil-page__session-question">
                      {item.question.length > 40 ? item.question.substring(0, 40) + '...' : item.question}
                    </div>
                    <div className="wyhil-page__session-meta">
                      <span className="wyhil-page__session-time">
                        {formatDate(item.call_start_time)}
                      </span>
                      <span className={`wyhil-page__session-status status-${item.final_status}`}>
                        {item.final_status}
                      </span>
                    </div>
                  </div>
                  <div className="wyhil-page__session-model">{item.llm_model}</div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* 우측: 상세 정보 또는 새 채팅 */}
        <main className="wyhil-page__detail">
          {!selectedItem ? (
            <div className="wyhil-page__new-chat-area">
              <h2 className="wyhil-page__new-chat-title">새 채팅</h2>
              <textarea
                className="wyhil-page__message-input"
                placeholder="메시지를 입력하세요..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={5}
              />
              <div className="wyhil-page__chat-controls">
                <select
                  className="wyhil-page__model-select"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                >
                  {MODELS.map((model) => (
                    <option key={model.value} value={model.value}>
                      {model.label}
                    </option>
                  ))}
                </select>
                <button
                  className="wyhil-page__send-button"
                  onClick={handleSendMessage}
                  disabled={!message.trim() || sendMessageMutation.isPending}
                >
                  {sendMessageMutation.isPending ? '전송 중...' : '전송'}
                </button>
              </div>
            </div>
          ) : (
            <div className="wyhil-page__detail-content">
              {/* 통화 정보 */}
              <div className="wyhil-page__detail-section">
                <h3 className="wyhil-page__detail-section-title">통화 정보</h3>
                <div className="wyhil-page__detail-info-grid">
                  <div className="wyhil-page__detail-info-row">
                    <span className="label">통화 ID</span>
                    <span className="value">{selectedItem.call_id}</span>
                  </div>
                  <div className="wyhil-page__detail-info-row">
                    <span className="label">수신 번호</span>
                    <span className="value">{selectedItem.receiver_number}</span>
                  </div>
                  <div className="wyhil-page__detail-info-row">
                    <span className="label">통화 시작</span>
                    <span className="value">{formatDate(selectedItem.call_start_time)}</span>
                  </div>
                  <div className="wyhil-page__detail-info-row">
                    <span className="label">통화 시간</span>
                    <span className="value">{selectedItem.call_duration_seconds ? `${selectedItem.call_duration_seconds}초` : '-'}</span>
                  </div>
                  <div className="wyhil-page__detail-info-row">
                    <span className="label">상태</span>
                    <span className="value">{selectedItem.final_status}</span>
                  </div>
                  <div className="wyhil-page__detail-info-row">
                    <span className="label">Q&A 횟수</span>
                    <span className="value">{selectedItem.qa_count}회</span>
                  </div>
                </div>
              </div>

              {/* 질문 */}
              <div className="wyhil-page__detail-section">
                <h3 className="wyhil-page__detail-section-title">질문</h3>
                <div className="wyhil-page__detail-text-content">
                  {selectedItem.question}
                </div>
              </div>

              {/* 답변 */}
              <div className="wyhil-page__detail-section">
                <div className="wyhil-page__detail-section-header">
                  <h3 className="wyhil-page__detail-section-title">답변</h3>
                  <span className="wyhil-page__detail-model-badge">
                    {selectedItem.llm_model}
                  </span>
                </div>
                <div className="wyhil-page__detail-text-content">
                  <MarkdownRenderer content={selectedItem.answer} />
                </div>
              </div>

              {/* 메타 정보 */}
              <div className="wyhil-page__detail-section">
                <h3 className="wyhil-page__detail-section-title">상세 정보</h3>
                <div className="wyhil-page__detail-info-grid">
                  <div className="wyhil-page__detail-info-row">
                    <span className="label">응답 시간</span>
                    <span className="value">{selectedItem.response_time.toFixed(3)}초</span>
                  </div>
                  <div className="wyhil-page__detail-info-row">
                    <span className="label">등록 일시</span>
                    <span className="value">{formatDate(selectedItem.reg_date)}</span>
                  </div>
                  {selectedItem.references_doc_id && (
                    <div className="wyhil-page__detail-info-row wyhil-page__detail-info-row--full">
                      <span className="label">참조 문서 ID</span>
                      <span className="value wyhil-page__detail-doc-ids">
                        {selectedItem.references_doc_id.split(',').map((docId: string, index: number) => (
                          <span key={index} className="wyhil-page__detail-doc-id">
                            {docId.trim()}
                          </span>
                        ))}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

