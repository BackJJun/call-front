import { useNavigate } from 'react-router-dom';
import { useAppLogout } from '../../hooks';
import { logout as logoutApi } from '../../api/authApi';
import { LanguageSelector } from './LanguageSelector';
import toast from 'react-hot-toast';

import './Header.css';

export const Header = () => {
  const navigate = useNavigate();
  const logout = useAppLogout();

  const handleLogout = async () => {
    try {
      // API 호출 (쿠키 기반 인증)
      await logoutApi();
      
      // 로컬 상태 정리
      logout();
      toast.success('로그아웃되었습니다.');
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      // 에러가 발생해도 로컬 상태는 정리
      logout();
      toast.error('로그아웃 중 오류가 발생했습니다.');
      navigate('/login', { replace: true });
    }
  };

  return (
    <header className="header">
      <div className="header__container">
        <div className="header__left">
        </div>
        <div className="header__right">
          <LanguageSelector />
          <button 
            className="header__logout-button"
            onClick={handleLogout}
            title="로그아웃"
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
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};
