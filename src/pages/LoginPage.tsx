import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { useAuth } from '../contexts/AuthContext';
import { login as loginApi } from '../api/authApi';
import toast from 'react-hot-toast';
import './LoginPage.css';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();

  // 이미 로그인된 경우 메인 페이지로 리다이렉트
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/callbot-service', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error('Please enter your email and password.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await loginApi({ email, password });

      // 최초 로그인인 경우 비밀번호 변경 페이지로 이동
      if (response.is_first_login) {
        toast('First login. Please change your password.', {
          icon: 'ℹ️',
        });
        navigate('/change-password', { replace: true });
        return;
      }

      // 사용자 정보 저장 (쿠키는 백엔드에서 자동 설정됨)
      const userInfo = {
        username: response.user_name,
        email: email,
        role: response.role,
        service_type: response.service_type,
      };

      login(userInfo);

      toast.success('Login successful!');
      navigate('/callbot-service', { replace: true });
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Login failed.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-page__card">
        <div className="login-page__header">
          <img
            src="/callboto-logo.png"
            alt="Callboto"
            className="login-page__logo"
          />
        </div>

        <form className="login-page__form" onSubmit={handleSubmit}>
          <div className="login-page__form-group">
            <label htmlFor="email" className="login-page__label">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="login-page__input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              autoComplete="email"
            />
          </div>

          <div className="login-page__form-group">
            <label htmlFor="password" className="login-page__label">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="login-page__input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              autoComplete="current-password"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="large"
            fullWidth
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </Button>
        </form>
      </div>
    </div>
  );
};
