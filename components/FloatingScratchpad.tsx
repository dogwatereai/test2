
import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeBreaks from 'rehype-breaks';
import { XIcon } from './icons/XIcon';
import { LATEX_SYMBOLS, Symbol as LatexSymbol } from '../data/latexSymbols';

interface FloatingScratchpadProps {
  onClose: () => void;
}

const FloatingScratchpad: React.FC<FloatingScratchpadProps> = ({ onClose }) => {
  const [note, setNote] = useState('');
  const [activeTab, setActiveTab] = useState(LATEX_SYMBOLS[0].name);
  const [position, setPosition] = useState({ x: window.innerWidth - 470, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const symbolsContainerRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (previewRef.current && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise([previewRef.current]).catch((err: any) => console.error(err));
    }
  }, [note]);

  useEffect(() => {
    if (symbolsContainerRef.current && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise([symbolsContainerRef.current]).catch((err: any) => console.error('MathJax typeset symbols error:', err));
    }
  }, [activeTab]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStartPos.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
    e.preventDefault();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStartPos.current.x,
      y: e.clientY - dragStartPos.current.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);
  
  const handleSymbolClick = (symbol: LatexSymbol) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.focus();
    const { selectionStart, selectionEnd, value } = textarea;

    const textBefore = value.substring(0, selectionStart);
    const textAfter = value.substring(selectionEnd);
    
    const dollarsBefore = (textBefore.match(/(?<!\\)\$/g) || []).length;
    const isInsideMath = dollarsBefore % 2 !== 0;

    let textToInsert = symbol.latex;
    const requiresContent = symbol.latex.includes('{}');
    
    if (!isInsideMath) {
        textToInsert = `$${symbol.latex}$`;
    }
    
    const newText = textBefore + textToInsert + textAfter;
    setNote(newText);
    
    setTimeout(() => {
        let finalCursorPos = selectionStart;
        if (!isInsideMath) {
            finalCursorPos += 1; // For the opening '$'
        }
        if (requiresContent) {
            const firstBrace = symbol.latex.indexOf('{');
            finalCursorPos += firstBrace + 1;
        } else {
            const matrixPos = symbol.latex.indexOf('&');
            if (matrixPos !== -1) {
                finalCursorPos += matrixPos;
            } else {
                finalCursorPos += symbol.latex.length;
            }
        }
        textarea.selectionStart = textarea.selectionEnd = finalCursorPos;
    }, 0);
  };

  return (
    <div
      ref={windowRef}
      className="floating-window w-[450px] h-[550px]"
      style={{ top: `${position.y}px`, left: `${position.x}px` }}
    >
      <header
        className="floating-window-header p-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between"
        onMouseDown={handleMouseDown}
      >
        <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Floating Scratchpad</h2>
        <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Close">
          <XIcon className="w-4 h-4" />
        </button>
      </header>
      <main className="p-3 flex-1 overflow-y-auto flex flex-col gap-3">
        <div className="flex flex-col h-32 shrink-0">
          <textarea
            ref={textareaRef}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Scratchpad for notes and formulas..."
            className="w-full flex-1 p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
        <div className="shrink-0">
          <div className="border-b border-slate-200 dark:border-slate-700">
            <nav className="-mb-px flex space-x-2 px-2 overflow-x-auto" aria-label="Tabs">
              {LATEX_SYMBOLS.map((category) => (
                <button
                  key={category.name}
                  onClick={() => setActiveTab(category.name)}
                  data-active={activeTab === category.name}
                  className="calculator-pad-tab whitespace-nowrap py-2 px-1 border-b-2 font-medium text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {category.name}
                </button>
              ))}
            </nav>
          </div>
          <div ref={symbolsContainerRef} className="p-2 grid grid-cols-6 gap-1 bg-slate-50 dark:bg-slate-900/50 rounded-b-md">
            {LATEX_SYMBOLS.find(c => c.name === activeTab)?.symbols.map(symbol => (
              <button
                key={symbol.name}
                onClick={() => handleSymbolClick(symbol)}
                title={symbol.name}
                className="calculator-pad-symbol-button p-2 text-base text-center bg-slate-200 dark:bg-slate-700 rounded-md hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
              >
                {`$${symbol.render}$`}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col min-h-[100px] flex-shrink-0">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Preview</label>
          <div ref={previewRef} className="w-full flex-1 p-2 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-md overflow-y-auto">
            <div className="prose prose-slate dark:prose-invert prose-sm max-w-none">
              <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{note || "..."}</ReactMarkdown>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default FloatingScratchpad;