import React from 'react';

interface DecorativeRectangleProps {
  className?: string;
  top?: string;
  left?: string;
  right?: string;
  bottom?: string;
  rotation?: number;
  width?: number;
  height?: number;
  opacity?: number;
  filled?: boolean;
}

export function DecorativeRectangle({
  className = '',
  top,
  left,
  right,
  bottom,
  rotation = 0,
  width = 100,
  height = 80,
  opacity = 0.2,
  filled = false,
}: DecorativeRectangleProps) {
  const style: React.CSSProperties = {
    position: 'absolute',
    width: `${width}px`,
    height: `${height}px`,
    transform: `rotate(${rotation}deg)`,
    opacity,
    ...(top && { top }),
    ...(left && { left }),
    ...(right && { right }),
    ...(bottom && { bottom }),
  };

  return (
    <div
      className={`pointer-events-none ${filled ? 'bg-gold' : 'border-2 border-gold'} ${className}`}
      style={style}
    />
  );
}

interface DecorativeRectanglesProps {
  variant?: 'scattered' | 'corners' | 'minimal';
}

export function DecorativeRectangles({ variant = 'scattered' }: DecorativeRectanglesProps) {
  if (variant === 'minimal') {
    return (
      <>
        <DecorativeRectangle top="10%" right="8%" rotation={12} width={100} height={80} />
        <DecorativeRectangle bottom="15%" left="5%" rotation={-8} width={80} height={60} />
      </>
    );
  }

  if (variant === 'corners') {
    return (
      <>
        <DecorativeRectangle top="5%" left="3%" rotation={-12} width={120} height={90} />
        <DecorativeRectangle top="10%" right="5%" rotation={15} width={100} height={80} />
        <DecorativeRectangle bottom="10%" left="8%" rotation={8} width={140} height={100} />
        <DecorativeRectangle bottom="5%" right="3%" rotation={-5} width={90} height={70} />
      </>
    );
  }

  // Default: scattered
  return (
    <>
      <DecorativeRectangle top="10%" left="5%" rotation={-12} width={120} height={90} />
      <DecorativeRectangle top="20%" right="8%" rotation={15} width={100} height={80} />
      <DecorativeRectangle top="40%" left="15%" rotation={45} width={60} height={60} opacity={0.1} />
      <DecorativeRectangle bottom="30%" right="12%" rotation={-5} width={90} height={70} />
      <DecorativeRectangle bottom="10%" left="10%" rotation={8} width={140} height={100} />
    </>
  );
}
