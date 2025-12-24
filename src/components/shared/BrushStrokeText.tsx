import React from 'react';

interface BrushStrokeTextProps {
  children: React.ReactNode;
  variant?: 1 | 2 | 3 | 4;
  className?: string;
}

export function BrushStrokeText({ children, variant = 1, className = '' }: BrushStrokeTextProps) {
  const variants = {
    1: {
      transform: 'rotate(-1.2deg) scaleX(1.08) scaleY(1.1)',
      borderRadius: '245px 25px 215px 35px / 25px 215px 35px 245px',
    },
    2: {
      transform: 'rotate(1.5deg) scaleX(1.06) scaleY(1.12)',
      borderRadius: '35px 245px 25px 235px / 235px 25px 245px 35px',
    },
    3: {
      transform: 'rotate(-0.8deg) scaleX(1.07) scaleY(1.15)',
      borderRadius: '215px 35px 245px 25px / 35px 245px 25px 215px',
    },
    4: {
      transform: 'rotate(0.9deg) scaleX(1.05) scaleY(1.13)',
      borderRadius: '25px 235px 35px 245px / 245px 35px 235px 25px',
    },
  };

  const style = variants[variant];

  return (
    <span className={`relative inline-block z-[1] font-bold ${className}`}>
      <span
        className="absolute -left-[0.4em] -right-[0.4em] -top-[0.15em] -bottom-[0.15em] bg-gold opacity-45 z-[-1]"
        style={style}
      />
      {children}
    </span>
  );
}
