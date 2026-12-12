import { useTheme } from '../../context/ThemeContext';
import { useSound } from '../../context/SoundContext';

const SPRING = 'transition-all duration-500 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)]';

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const { playSwitch } = useSound();
  const dark = theme === 'dark';

  return (
    <button
      onClick={(e) => { playSwitch(); toggleTheme(e); }}
      className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 active:scale-90 transition-[transform,background-color] duration-200 relative"
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <div className="relative w-5 h-5 flex items-center justify-center">
        {/* Sun: core grows in, rays spin into place */}
        <svg
          className={`absolute w-5 h-5 text-accent ${SPRING} ${dark ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-50 -rotate-90'}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="5" />
          <g className={`origin-center ${SPRING} ${dark ? 'rotate-0 scale-100' : 'rotate-45 scale-50'}`} style={{ transformBox: 'fill-box' }}>
            <path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
          </g>
        </svg>

        {/* Moon: swings in from the other side */}
        <svg
          className={`absolute w-5 h-5 text-[var(--color-text-primary)] ${SPRING} ${dark ? 'opacity-0 scale-50 rotate-90' : 'opacity-100 scale-100 rotate-0'}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </div>
    </button>
  );
};
