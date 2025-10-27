
import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeBreaks from 'rehype-breaks';
import { XIcon } from './icons/XIcon';

interface ChatPreviewModalProps {
  content: string;
  onClose: () => void;
}

const ChatPreviewModal: React.FC<ChatPreviewModalProps> = ({ content, onClose }) => {
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (previewRef.current && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise([previewRef.current]).catch((err: any) => console.error(err));
    }
  }, [content]);

  return (
    <div className="fixed inset-0 bg-slate-900 bg-opacity-75 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl flex flex-col h-auto max-h-[70vh]">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Message Preview</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Close">
            <XIcon className="w-5 h-5" />
          </button>
        </header>
        <main ref={previewRef} className="p-6 flex-1 overflow-y-auto">
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{content}</ReactMarkdown>
          </div>
        </main>
        <footer className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-end items-center shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
            Close
          </button>
        </footer>
      </div>
    </div>
  );
};

export default ChatPreviewModal;