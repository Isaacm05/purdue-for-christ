import React from 'react';
import { LucideIcon } from 'lucide-react';

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
  '215px 35px 205px 45px / 45px 205px 35px 215px',
  '45px 205px 35px 215px / 215px 35px 205px 45px',
  '225px 25px 235px 35px / 35px 245px 25px 215px',
  '255px 15px 225px 25px / 25px 225px 25px 255px',
];

interface PaintBlobCardProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  index?: number;
  onClick?: () => void;
  href?: string;
  className?: string;
  children?: React.ReactNode;
}

export function PaintBlobCard({
  title,
  description,
  icon: Icon,
  index = 0,
  onClick,
  href,
  className = '',
  children,
}: PaintBlobCardProps) {
  const shape = BLOB_SHAPES[index % BLOB_SHAPES.length];
  const secondShape = BLOB_SHAPES[(index + 2) % BLOB_SHAPES.length];
  
  const content = (
    <>
      {/* Layer 1: Background */}
      <div
        className="absolute inset-0 bg-gold/20 transition-all duration-500 ease-out group-hover:bg-gold/90 group-hover:scale-[1.02] group-hover:-translate-y-1 shadow-sm group-hover:shadow-xl z-0"
        style={{ borderRadius: shape }}
      />

      {/* Layer 2: Decorative offset */}
      <div
        className="absolute inset-0 bg-gold/10 transition-all duration-700 ease-out group-hover:bg-gold/0 group-hover:scale-105 z-[-1]"
        style={{ borderRadius: secondShape, transform: 'rotate(1deg)' }}
      />

      {/* Content */}
      <div className="relative z-10 p-8 flex flex-col h-full transition-colors duration-300 group-hover:text-white">
        {Icon && (
          <div className="w-12 h-12 mb-4 text-gold group-hover:text-white transition-colors">
            <Icon className="w-full h-full" />
          </div>
        )}
        
        <h3 className="text-2xl font-heading font-bold mb-3 text-gray-900 group-hover:text-white transition-colors">
          {title}
        </h3>
        
        <p className="text-gray-600 leading-relaxed group-hover:text-white/90 transition-colors flex-grow">
          {description}
        </p>
        
        {children}
      </div>
    </>
  );

  const baseClass = `group relative w-full min-h-[280px] flex flex-col text-left cursor-pointer ${className}`;

  if (href) {
    return (
      <a href={href} className={baseClass}>
        {content}
      </a>
    );
  }

  return (
    <button onClick={onClick} className={baseClass}>
      {content}
    </button>
  );
}

// Simplified version for smaller cards
interface SmallBlobCardProps {
  title: string;
  description: string;
  index?: number;
  href?: string;
}

export function SmallBlobCard({ title, description, index = 0, href }: SmallBlobCardProps) {
  const shape = BLOB_SHAPES[index % BLOB_SHAPES.length];
  
  const content = (
    <>
      <div
        className="absolute inset-0 bg-gold/25 transition-all duration-400 ease-out group-hover:bg-gold/90 z-0"
        style={{ borderRadius: shape }}
      />
      <div className="relative z-10 p-6">
        <h3 className="font-heading font-bold text-xl text-gray-900 mb-2 group-hover:text-white transition-colors">
          {title}
        </h3>
        <p className="text-sm text-gray-600 group-hover:text-white/90 transition-colors">
          {description}
        </p>
      </div>
    </>
  );

  if (href) {
    return (
      <a href={href} className="group relative block transition-transform hover:-translate-y-1">
        {content}
      </a>
    );
  }

  return (
    <div className="group relative transition-transform hover:-translate-y-1">
      {content}
    </div>
  );
}
