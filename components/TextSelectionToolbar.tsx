
import React from 'react';
import { BookmarkIcon } from './icons/BookmarkIcon';

interface TextSelectionToolbarProps {
  position: { top: number; left: number };
  onHighlight: (color: 'yellow' | 'green' | 'blue' | 'pink') => void;
  onBookmark: () => void;
  onAskAI: () => void;
}

const TextSelectionToolbar: React.FC<TextSelectionToolbarProps> = ({ position, onHighlight, onBookmark, onAskAI }) => {
  const colors: ('yellow' | 'green' | 'blue' | 'pink')[] = ['yellow', 'green', 'blue', 'pink'];

  return (
    <div
      className="absolute z-50 bg-slate-800 dark:bg-slate-900 text-white rounded-lg shadow-2xl flex items-center p-1 gap-1"
      style={{
        top: `${position.top}px`,
        left: `${position.left}px`,
        transform: 'translateX(-50%)',
      }}
      onMouseDown={(e) => e.preventDefault()} // Prevents the toolbar click from clearing the selection
    >
      {colors.map(color => (
        <button
          key={color}
          onClick={() => onHighlight(color)}
          className={`w-6 h-6 rounded-md bg-${color}-400 hover:ring-2 ring-white transition-all`}
          aria-label={`Highlight ${color}`}
        />
      ))}
      <div className="w-px h-5 bg-slate-600 dark:bg-slate-700 mx-1"></div>
      <button onClick={onBookmark} className="p-1.5 hover:bg-slate-700 rounded-md" aria-label="Bookmark selection">
        <BookmarkIcon className="w-4 h-4" />
      </button>
      <button onClick={onAskAI} className="p-1.5 hover:bg-slate-700 rounded-md text-xs font-bold" aria-label="Ask AI about selection">
        AI
      </button>
    </div>
  );
};

export default TextSelectionToolbar;
