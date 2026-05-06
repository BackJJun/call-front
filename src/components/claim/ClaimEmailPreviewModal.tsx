import { useEffect, useState } from 'react';
import './ClaimEmailPreviewModal.css';

interface ClaimEmailPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  emailContent: string;
  subject?: string;
}

export const ClaimEmailPreviewModal = ({ isOpen, onClose, emailContent, subject }: ClaimEmailPreviewModalProps) => {
  const [htmlContent, setHtmlContent] = useState('');

  useEffect(() => {
    if (isOpen && emailContent) {
      // HTML 템플릿 로드 및 데이터 주입
      fetch('/callboto_template.html')
        .then(res => res.text())
        .then(template => {
          // emailContent에서 데이터 파싱
          const parseData = (content: string) => {
            const data: Record<string, string> = {};
            
            // "고객이 "..." 형식의 텍스트 추출
            const customerSaidMatch = content.match(/고객이 "([^"]+)"/g);
            if (customerSaidMatch && customerSaidMatch.length >= 2) {
              data.claimContent = customerSaidMatch[0].replace(/고객이 "|"/g, '');
              data.requestDetails = customerSaidMatch[1].replace(/고객이 "|"/g, '');
            }
            
            // 고객명 추출
            const nameMatch = content.match(/고객명:\s*([^\n]+)/);
            if (nameMatch) data.customerName = nameMatch[1].trim();
            
            // 연락처 추출
            const phoneMatch = content.match(/연락처:\s*([^\n]+)/);
            if (phoneMatch) data.phoneNumber = phoneMatch[1].trim();
            
            // 클레임 유형 추출
            const typeMatch = content.match(/클레임 유형:\s*([^\n]+)/);
            if (typeMatch) data.claimType = typeMatch[1].trim();
            
            // 고객 요청 추출
            const requestMatch = content.match(/고객 요청:\s*([^\n]+)/);
            if (requestMatch) data.customerRequest = requestMatch[1].trim();
            
            // 위험도 추출
            const riskMatch = content.match(/위험도:\s*([^\n]+)/);
            if (riskMatch) data.riskLevel = riskMatch[1].trim();
            
            // 전달 방식 추출
            const methodMatch = content.match(/전달 방식:\s*([^\n]+)/);
            if (methodMatch) data.deliveryMethod = methodMatch[1].trim();
            
            return data;
          };

          const parsedData = parseData(emailContent);
          
          // subject가 제공되면 사용, 아니면 파싱된 데이터 사용
          const claimTitle = subject || parsedData.claimType || '클레임 제목';
          
          // 데이터를 템플릿에 주입
          let filledTemplate = template
            .replace(/배송된 상품에 문제가 있어요\./g, claimTitle)
            .replace(/2026\. 01\. 29 PM 10:00/g, new Date().toLocaleString('ko-KR'))
            .replace(/홍 길 동/g, parsedData.customerName || '고객명')
            .replace(/010-1234-5678/g, parsedData.phoneNumber || '010-0000-0000')
            .replace(/배송된 상품 상태에 문제가 있다고 말씀하였으며, 상품이 파손된 상태로 도착했다는 내용을 전달했습니다\./g, parsedData.claimContent || '클레임 내용')
            .replace(/교환 또는 적절한 조치를 요청하였으며, 빠른 확인을 희망하고 있다/g, parsedData.requestDetails || '요청 사항')
            .replace(/배송 중 상품 파손/g, parsedData.claimType || '클레임 유형')
            .replace(/상품 교환 요청/g, parsedData.customerRequest || '고객 요청')
            .replace(/전화 통화\(콜보토 수신\)/g, parsedData.deliveryMethod || '전화 통화(콜보토 수신)');
          
          // 템플릿 크기를 줄이고 스타일 개선
          filledTemplate = filledTemplate.replace(
            '</head>',
            `<style>
              * {
                box-sizing: border-box;
              }
              
              html, body { 
                margin: 0 !important;
                padding: 0 !important;
                background-color: #f8fafc !important;
                height: auto !important;
                min-height: 0 !important;
              }
              
              /* 외부 테이블 크기 조정 */
              table[role="presentation"][width="600px"] {
                width: 100% !important;
                max-width: 680px !important;
                margin: 0 auto !important;
                border: none !important;
                background-color: #f8fafc !important;
              }
              
              /* 내부 테이블 크기 조정 */
              table[role="presentation"][width="600"] { 
                width: 100% !important; 
                max-width: 680px !important;
                margin: 0 auto !important;
              }
              
              /* 패딩 조정 */
              td[style*="padding:32px"] { padding: 28px 24px !important; }
              td[style*="padding:24px"] { padding: 20px !important; }
              td[style*="padding:20px"] { padding: 18px !important; }
              
              /* 폰트 크기 조정 */
              td[style*="font-size:18px"] { font-size: 17px !important; line-height: 24px !important; }
              td[style*="font-size:14px"] { font-size: 14px !important; line-height: 20px !important; }
              td[style*="font-size:13px"] { font-size: 13px !important; line-height: 19px !important; }
              
              /* 여백 조정 - 더 작게 */
              tr td[style*="height:14px"] {
                height: 4px !important;
                line-height: 4px !important;
              }
              
              /* 푸터 하단 패딩 조정 */
              td[style*="padding:24px 24px 18px"] {
                padding: 20px 24px 16px !important;
              }
              
              /* 마지막 빈 row 완전히 제거 */
              table[role="presentation"][width="600"] > tbody > tr:last-child,
              table[role="presentation"][width="600"] > tr:last-child {
                display: none !important;
              }
              
              /* 그림자 제거 */
              table[role="presentation"] {
                box-shadow: none !important;
              }
            </style>
            </head>`
          );
          
          setHtmlContent(filledTemplate);
        })
        .catch(err => {
          console.error('Failed to load template:', err);
          setHtmlContent('<p>템플릿을 불러올 수 없습니다.</p>');
        });
    }
  }, [isOpen, emailContent, subject]);

  if (!isOpen) return null;

  return (
    <div className="claim-email-preview-overlay" onClick={onClose}>
      <div className="claim-email-preview-modal" onClick={(e) => e.stopPropagation()}>
        <div className="claim-email-preview-header">
          <h2>클레임 상세내역</h2>
          <button className="claim-email-preview-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="claim-email-preview-content">
          <iframe
            srcDoc={htmlContent}
            title="Email Preview"
            className="claim-email-iframe"
            sandbox="allow-same-origin"
          />
        </div>
      </div>
    </div>
  );
};
