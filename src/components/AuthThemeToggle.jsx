import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/** Fixed corner control for login/signup/reset (pages without Navbar). */
export default function AuthThemeToggle() {
  const { isDark, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      className="auth-theme-toggle"
      onClick={toggleTheme}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
