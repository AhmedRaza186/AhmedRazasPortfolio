// A laptop drawn with CSS. Set --lid (degrees, 0 is open) on it or on a parent.
export const Laptop = ({ children, className = '', lidClass = '' }) => (
  <div className={`relative [transform-style:preserve-3d] ${className}`}>
    <div className={`relative aspect-video p-[1.1%] rounded-t-[2.2%] bg-[#0c0d11] ring-2 ring-[var(--color-border-strong)] shadow-[0_-30px_90px_-30px_rgba(0,0,0,0.25)] origin-bottom [transform:rotateX(calc(var(--lid,0)*-1deg))] ${lidClass}`}>
      <div className="relative w-full h-full overflow-hidden rounded-[0.8%] bg-[#14161f]">{children}</div>
    </div>
    {/* The keyboard, lying almost flat towards you */}
    <div className="absolute top-full inset-x-0 aspect-[16/9] origin-top [transform:rotateX(80deg)] rounded-b-[4%] bg-[linear-gradient(#8d929b,#c9ccd3)] shadow-[0_60px_120px_rgba(0,0,0,0.45)]">
      <div className="absolute left-[7%] right-[7%] top-[9%] h-[48%] rounded-md bg-[#15161b] p-[0.6%]">
        <div className="w-full h-full opacity-80 bg-[linear-gradient(#15161b_14%,transparent_14%),linear-gradient(90deg,#15161b_12%,#31343d_12%)] bg-[length:100%_20%,7.14%_100%]" />
      </div>
      <div className="absolute left-[33%] right-[33%] top-[62%] h-[32%] rounded-md bg-black/15" />
    </div>
  </div>
);
