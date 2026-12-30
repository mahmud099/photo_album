import { useTheme } from '../context/ThemeContext.jsx';
import { Sun, Moon } from './Icons.jsx';

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`;
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
      <span className="theme-knob">{theme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}</span>
    </button>
  );
}
