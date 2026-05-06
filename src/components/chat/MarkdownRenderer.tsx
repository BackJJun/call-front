/**
 * 마크다운 렌더링 컴포넌트
 */

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import './MarkdownRenderer.css';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer = ({ content }: MarkdownRendererProps) => {
  // \n\n을 \n으로 변환하여 문단 간격 줄이기 (모든 연속된 줄바꿈을 단일 줄바꿈으로)
  const normalizedContent = content
    .replace(/\n\n+/g, '\n')  // 2개 이상의 연속된 \n을 단일 \n으로
    .replace(/\r\n\r\n+/g, '\r\n')  // Windows 스타일 줄바꿈도 처리
    .replace(/\r\n/g, '\n');  // 모든 \r\n을 \n으로 통일
  
  return (
    <div className="markdown-renderer">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          // 제목 스타일
          h1: ({...props}) => <h1 style={{marginBottom: '8px', marginTop: '16px'}} {...props} />,
          h2: ({...props}) => <h2 style={{marginBottom: '8px', marginTop: '16px'}} {...props} />,
          h3: ({...props}) => <h3 style={{marginBottom: '8px', marginTop: '16px'}} {...props} />,
          h4: ({...props}) => <h4 style={{marginBottom: '8px', marginTop: '16px'}} {...props} />,
          h5: ({...props}) => <h5 style={{marginBottom: '8px', marginTop: '16px'}} {...props} />,
          h6: ({...props}) => <h6 style={{marginBottom: '8px', marginTop: '16px'}} {...props} />,
          // 문단 스타일
          p: ({...props}) => <p style={{marginBottom: '8px', marginTop: '4px'}} {...props} />,
          // 리스트 스타일
          ul: ({...props}) => <ul style={{marginBottom: '8px', marginTop: '4px'}} {...props} />,
          li: ({...props}) => (
            <li style={{marginBottom: '0px'}} {...props} />  // 핵심!
          ),
          // br 태그 커스텀 처리 - 줄바꿈만 적용하고 추가 여백 없음
          br: () => {
            return <br style={{ display: 'block', margin: 0, content: '""' }} />;
          },
          // 코드 블록 스타일링
          code: ({className, children, ...props}) => {
            const isInline = !className;
            return isInline ? (
              <code className="markdown-inline-code" {...props}>
                {children}
              </code>
            ) : (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
          // 링크는 새 탭에서 열기
          a: ({children, ...props}) => (
            <a {...props} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {normalizedContent}
      </ReactMarkdown>
    </div>
  );
};

