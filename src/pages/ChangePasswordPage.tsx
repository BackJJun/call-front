import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { changePassword } from '../api/authApi';
import toast from 'react-hot-toast';
import './ChangePasswordPage.css';

export const ChangePasswordPage = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!newPassword.trim()) {
      toast.error('Please enter a new password.');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      await changePassword(newPassword);
      toast.success('Password changed successfully. Please login again.');
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Change password error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to change password.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="change-password-page">
      <div className="change-password-page__card">
        <div className="change-password-page__header">
          <img 
            src="/callboto-logo.png" 
            alt="Callboto" 
            className="change-password-page__logo"
          />
          <h1 className="change-password-page__title">Change Password</h1>
          <p className="change-password-page__subtitle">
            This is your first login. Please set a new password.
          </p>
        </div>

        <form className="change-password-page__form" onSubmit={handleSubmit}>
          <div className="change-password-page__form-group">
            <label htmlFor="newPassword" className="change-password-page__label">
              New Password
            </label>
            <input
              id="newPassword"
              type="password"
              className="change-password-page__input"
              placeholder="Enter new password (minimum 8 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isLoading}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className="change-password-page__form-group">
            <label htmlFor="confirmPassword" className="change-password-page__label">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              className="change-password-page__input"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="large"
            fullWidth
            disabled={isLoading}
          >
            {isLoading ? 'Changing...' : 'Change Password'}
          </Button>
        </form>
      </div>
    </div>
  );
};
