import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BlobMarkdownProps {
  content: string;
  className?: string;
}

const BLOB_SHAPES = [
  '235px 25px 215px 35px / 25px 215px 35px 245px',
  '35px 215px 25px 225px / 215px 35px 225px 25px',
  '215px 35px 205px 45px / 45px 205px 35px 215px',
  '45px 205px 35px 215px / 215px 35px 205px 45px',
];

export function BlobMarkdown({ content, className = '' }: BlobMarkdownProps) {
  return (
    <div className={`blob-markdown ${className}`}>
      <style>{`
        .cta-button {
          display: inline-block;
          margin-top: 1rem;
          padding: 0.75rem 1.5rem;
          background-color: #D4AF37;
          color: black;
          font-weight: bold;
          text-decoration: none;
          border-radius: 0.5rem;
          transition: all 0.2s;
        }
        .cta-button:hover {
          background-color: #C4A037;
          transform: translateY(-2px);
        }
      `}</style>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          // Headings with blob backgrounds
          h1: ({ node, ...props }) => (
            <div className="relative mb-8 mt-12 first:mt-0">
              <div
                className="absolute inset-0 bg-gold/20 -z-10"
                style={{
                  borderRadius: BLOB_SHAPES[0],
                  transform: 'scale(1.05)',
                }}
              />
              <h1
                className="font-heading text-4xl md:text-5xl font-bold text-gray-900 px-6 py-4"
                {...props}
              />
            </div>
          ),
          h2: ({ node, ...props }) => (
            <div className="relative mb-6 mt-10">
              <div
                className="absolute inset-0 bg-gold/15 -z-10"
                style={{
                  borderRadius: BLOB_SHAPES[1],
                  transform: 'scale(1.03)',
                }}
              />
              <h2
                className="font-heading text-3xl md:text-4xl font-bold text-gray-900 px-5 py-3"
                {...props}
              />
            </div>
          ),
          h3: ({ node, ...props }) => (
            <div className="relative mb-4 mt-8">
              <div
                className="absolute inset-0 bg-gold/10 -z-10"
                style={{
                  borderRadius: BLOB_SHAPES[2],
                  transform: 'scale(1.02)',
                }}
              />
              <h3
                className="font-heading text-2xl md:text-3xl font-bold text-gray-900 px-4 py-2"
                {...props}
              />
            </div>
          ),
          h4: ({ node, ...props }) => (
            <h4 className="font-heading text-xl md:text-2xl font-bold text-gray-900 mb-3 mt-6" {...props} />
          ),
          h5: ({ node, ...props }) => (
            <h5 className="font-heading text-lg md:text-xl font-bold text-gray-900 mb-2 mt-4" {...props} />
          ),
          h6: ({ node, ...props }) => (
            <h6 className="font-heading text-base md:text-lg font-bold text-gray-900 mb-2 mt-3" {...props} />
          ),

          // Paragraphs with spacing
          p: ({ node, ...props }) => (
            <p className="text-gray-700 text-lg leading-relaxed mb-6" {...props} />
          ),

          // Links with gold color and blob hover effect
          a: ({ node, href, children, ...props }) => {
            const isExternal = href?.startsWith('http');
            return (
              <a
                href={href}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="relative inline-flex items-center gap-1 text-gold hover:text-gold/80 font-bold transition-colors group"
                {...props}
              >
                <span className="relative">
                  {children}
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gold/30 group-hover:bg-gold/50 transition-colors" />
                </span>
                {isExternal && <ExternalLink className="w-4 h-4" />}
              </a>
            );
          },

          // Lists
          ul: ({ node, ...props }) => (
            <ul className="space-y-3 mb-6 ml-6" {...props} />
          ),
          ol: ({ node, ...props }) => (
            <ol className="space-y-3 mb-6 ml-6 list-decimal" {...props} />
          ),
          li: ({ node, ...props }) => (
            <li className="text-gray-700 text-lg leading-relaxed" {...props} />
          ),

          // Blockquotes with blob background
          blockquote: ({ node, ...props }) => (
            <div className="relative my-8">
              <div
                className="absolute inset-0 bg-gold/10 -z-10"
                style={{
                  borderRadius: BLOB_SHAPES[3],
                }}
              />
              <blockquote
                className="border-l-4 border-gold px-6 py-4 my-0"
                {...props}
              />
            </div>
          ),

          // Code blocks with blob background
          code: ({ node, inline, className, children, ...props }: any) => {
            if (inline) {
              return (
                <code
                  className="bg-gray-100 text-gray-900 px-2 py-0.5 rounded font-mono text-base"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <div className="relative my-6">
                <div
                  className="absolute inset-0 bg-gray-900/5 -z-10"
                  style={{
                    borderRadius: BLOB_SHAPES[1],
                    transform: 'scale(1.02)',
                  }}
                />
                <pre className="bg-gray-900 text-gray-100 p-6 rounded-xl overflow-x-auto">
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            );
          },

          // Tables with blob styling
          table: ({ node, ...props }) => (
            <div className="relative my-8 overflow-x-auto">
              <div
                className="absolute inset-0 bg-gold/5 -z-10"
                style={{
                  borderRadius: BLOB_SHAPES[2],
                }}
              />
              <table className="w-full border-collapse" {...props} />
            </div>
          ),
          th: ({ node, ...props }) => (
            <th className="bg-gold/20 text-gray-900 font-heading font-bold px-4 py-3 text-left border-b-2 border-gold" {...props} />
          ),
          td: ({ node, ...props }) => (
            <td className="px-4 py-3 text-gray-700 border-b border-gray-200" {...props} />
          ),

          // Horizontal rule with blob
          hr: ({ node, ...props }) => (
            <div className="relative my-12">
              <div
                className="h-1 bg-gold/30"
                style={{
                  borderRadius: '50%',
                }}
              />
            </div>
          ),

          // Strong/bold text
          strong: ({ node, ...props }) => (
            <strong className="font-bold text-gray-900" {...props} />
          ),

          // Emphasis/italic text
          em: ({ node, ...props }) => (
            <em className="italic text-gray-800" {...props} />
          ),

          // Images with blob frame
          img: ({ node, src, alt, ...props }) => (
            <div className="relative my-8">
              <div
                className="absolute inset-0 bg-gold/10 -z-10"
                style={{
                  borderRadius: BLOB_SHAPES[0],
                  transform: 'scale(1.05)',
                }}
              />
              <img
                src={src}
                alt={alt}
                className="w-full rounded-xl shadow-lg"
                {...props}
              />
              {alt && (
                <p className="text-center text-sm text-gray-500 mt-3 italic">{alt}</p>
              )}
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
