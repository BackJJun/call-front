import { useTheme } from '../../hooks';
import { FiSun, FiMoon } from 'react-icons/fi';
import { IconButton } from '../common/IconButton';

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <IconButton
      onClick={toggleTheme}
      aria-label={theme === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'}
    >
      {theme === 'light' ? <FiMoon /> : <FiSun />}
    </IconButton>
  );
};

