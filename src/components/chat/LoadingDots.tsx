import { useLanguage } from '../../hooks';
import './LoadingDots.css';

export const LoadingDots = () => {
  const { language } = useLanguage();
  
  const loadingTexts = {
    ko: '답변 생성중...',
    ja: '回答生成中...',
  };

  return (
    <div className="loading-dots">
      <div className="loading-dots__container">
        <div className="loading-dots__dots">
          <span className="loading-dots__dot"></span>
          <span className="loading-dots__dot"></span>
          <span className="loading-dots__dot"></span>
        </div>
        <span className="loading-dots__text">
          {loadingTexts[language as keyof typeof loadingTexts] || loadingTexts.ko}
        </span>
      </div>
    </div>
  );
};

