// Small round mark for the assistant: the site's accent with a spark.
export const AssistantAvatar = ({ size = 32, className = '' }) => (
  <span
    className={`shrink-0 grid place-items-center rounded-full text-white shadow-[0_4px_12px_-4px_var(--color-accent)] ${className}`}
    style={{ width: size, height: size, background: 'radial-gradient(circle at 30% 25%, color-mix(in srgb, var(--color-accent) 55%, white), var(--color-accent) 70%)' }}
    aria-hidden="true"
  >
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.5l1.9 5.6a3 3 0 0 0 1.9 1.9l5.7 2-5.7 2a3 3 0 0 0-1.9 1.9L12 21.5l-1.9-5.6a3 3 0 0 0-1.9-1.9l-5.7-2 5.7-2a3 3 0 0 0 1.9-1.9L12 2.5z" />
    </svg>
  </span>
);
