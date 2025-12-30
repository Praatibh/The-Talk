import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';

// We declare katex on window because we load it via CDN in index.html to avoid heavy bundlers
declare global {
  interface Window {
    katex: any;
  }
}

interface MathRendererProps {
  content: string;
  className?: string;
}

const MathRenderer: React.FC<MathRendererProps> = ({ content, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Custom renderer logic to find $$ equations and render them
  // Since we are in a simple setup without heavy rehype plugins, we do a two-pass render:
  // 1. Render Markdown to HTML (via ReactMarkdown)
  // 2. Post-process the DOM to find $$ delimiters and use window.katex
  // Note: For a production app, rehype-katex is better, but this is robust for this file structure.

  // Simplified approach: Split string by $$ and render parts
  const parts = content.split(/(\$\$[\s\S]*?\$\$)/g);

  return (
    <div className={`prose prose-invert prose-lg max-w-none ${className}`}>
      {parts.map((part, index) => {
        if (part.startsWith('$$') && part.endsWith('$$')) {
            const math = part.slice(2, -2);
            try {
                if (window.katex) {
                    const html = window.katex.renderToString(math, { 
                        displayMode: true,
                        throwOnError: false 
                    });
                    return <div key={index} dangerouslySetInnerHTML={{ __html: html }} />;
                }
                return <code key={index} className="text-yellow-400 block p-2">{part}</code>;
            } catch (e) {
                return <code key={index} className="text-red-400">{part}</code>;
            }
        } else {
           // Standard markdown for text parts
           return <ReactMarkdown key={index} components={{
             p: ({node, ...props}) => <p className="mb-4 leading-relaxed text-slate-300" {...props} />,
             ul: ({node, ...props}) => <ul className="list-disc list-outside ml-6 mb-4 space-y-2 text-slate-300" {...props} />,
             li: ({node, ...props}) => <li className="pl-1" {...props} />,
             strong: ({node, ...props}) => <strong className="text-sky-400 font-semibold" {...props} />,
             em: ({node, ...props}) => <em className="text-indigo-300 not-italic" {...props} />,
           }}>{part}</ReactMarkdown>;
        }
      })}
    </div>
  );
};

export default MathRenderer;