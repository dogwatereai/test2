
import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';

interface BookmarkHoverBubbleProps {
  noteContent: string;
  position: { top: number; left: number };
}

const BookmarkHoverBubble: React.FC<BookmarkHoverBubbleProps> = ({ noteContent, position }) => {
  const bubbleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bubbleRef.current && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise([bubbleRef.current]).catch((err: any) => console.error(err));
    }
  }, [noteContent]);

  return (
    <div
      ref={bubbleRef}
      className="bookmark-bubble absolute z-50 w-64 max-w-xs p-3 text-sm font-light text-slate-800 bg-white border border-slate-200 rounded-lg shadow-xl dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
      style={{
        top: position.top,
        left: position.left,
        transform: 'translateX(-50%) translateY(-100%)',
      }}
    >
      <div className="prose prose-sm prose-slate dark:prose-invert max-w-none">
        <ReactMarkdown rehypePlugins={[rehypeRaw]}>{noteContent}</ReactMarkdown>
      </div>
    </div>
  );
};

export default BookmarkHoverBubble;
