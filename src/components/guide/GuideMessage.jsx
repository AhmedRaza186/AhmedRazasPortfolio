import React from 'react';

export const GuideMessage = ({ messageData, isVisible }) => {
  return (
    <div 
      className={`absolute left-5 top-1/2 -translate-y-1/2 w-max max-w-[260px] pointer-events-none transition-all duration-700 ease-out flex flex-col gap-1 rounded-xl border border-border-subtle bg-elevated/90 backdrop-blur-md px-3.5 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)] ${
        isVisible 
          ? 'opacity-100 translate-y-[-50%]' 
          : 'opacity-0 translate-y-[-40%]'
      }`}
    >
      <div className="font-meta text-[10px] tracking-widest text-[var(--color-accent)]">
        SYSTEM / {messageData.label.split(' / ')[0]}
      </div>
      <div className="font-meta text-xs tracking-widest text-[var(--color-text-primary)] leading-tight">
        {messageData.message}
      </div>
    </div>
  );
};
