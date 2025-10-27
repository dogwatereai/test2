import React, { useRef, useEffect, useMemo } from 'react';
import { SavedFact } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface SavedFactCardProps {
  fact: SavedFact;
  onDelete?: () => void;
}

const SavedFactCard: React.FC<SavedFactCardProps> = ({ fact, onDelete }) => {
  const contentRef = useRef<HTMLDivElement>(null);

  const processedContent = useMemo(() => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = fact.content;
    tempDiv.querySelector('.save-fact-btn')?.remove();
    return tempDiv.innerHTML;
  }, [fact.content]);


  useEffect(() => {
    if (contentRef.current && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise([contentRef.current]).catch(console.error);
    }
  }, [processedContent]);

  return (
    <div className="group relative" ref={contentRef}>
      <div className="theorem-box not-prose" dangerouslySetInnerHTML={{ __html: processedContent }} />
      {onDelete && (
        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onDelete} className="p-1.5 text-slate-500 hover:text-red-500 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Delete Fact">
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default SavedFactCard;
