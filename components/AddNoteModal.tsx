
import React, { useState, useEffect, useRef } from 'react';
import { XIcon } from './icons/XIcon';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeBreaks from 'rehype-breaks';
import { LATEX_SYMBOLS, Symbol as LatexSymbol } from '../data/latexSymbols';


interface AddNoteModalProps {
  bookmarkedText: string;
  initialNote?: string;
  onSave: (note: string) => void;
  onClose: () => void;
}

const AddNoteModal: React.FC<AddNoteModalProps> = ({ bookmarkedText, initialNote = '', onSave, onClose }) => {
  const [note, setNote] = useState(initialNote);
  const [activeTab, setActiveTab] = useState(LATEX_SYMBOLS[0].name);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const symbolsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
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
  }, [note]);

  useEffect(() => {
    if (symbolsContainerRef.current && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise([symbolsContainerRef.current]).catch((err: any) => console.error('MathJax typeset symbols error:', err));
    }
  }, [activeTab]);


  const handleSave = () => {
    onSave(note);
  };

  const handleSymbolClick = (symbol: LatexSymbol) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.focus();
    const { selectionStart, selectionEnd, value } = textarea;

    const textBefore = value.substring(0, selectionStart);
    const textAfter = value.substring(selectionEnd);
    
    // Check if cursor is inside an odd number of non-escaped dollar signs
    const dollarsBefore = (textBefore.match(/(?<!\\)\$/g) || []).length;
    const isInsideMath = dollarsBefore % 2 !== 0;

    let textToInsert = symbol.latex;
    // Special handling for symbols that require user input
    const requiresContent = symbol.latex.includes('{}');
    
    if (!isInsideMath) {
        textToInsert = `$${symbol.latex}$`;
    }
    
    const newText = textBefore + textToInsert + textAfter;
    setNote(newText);
    
    // Set cursor position after React state update
    setTimeout(() => {
        let finalCursorPos = selectionStart;
        if (!isInsideMath) {
            finalCursorPos += 1; // For the opening '$'
        }

        if (requiresContent) {
            const firstBrace = symbol.latex.indexOf('{');
            finalCursorPos += firstBrace + 1;
        } else {
             // For matrices, place cursor in the first cell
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
    <div className="fixed inset-0 bg-slate-900 bg-opacity-75 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-3xl flex flex-col h-[90vh] max-h-[800px]">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Add Note to Bookmark</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Close">
            <XIcon className="w-5 h-5" />
          </button>
        </header>
        <main className="p-6 flex-1 overflow-y-auto flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Bookmarked Text</label>
            <p className="p-3 bg-slate-100 dark:bg-slate-900 rounded-md text-sm italic text-slate-600 dark:text-slate-300">
              "{bookmarkedText}"
            </p>
          </div>
          
          <div className="flex flex-col h-40 shrink-0">
            <label htmlFor="note-textarea" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Your Note</label>
            <textarea
                id="note-textarea"
                ref={textareaRef}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Type your note here. Markdown and LaTeX ($...$) are supported."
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
            <div ref={symbolsContainerRef} className="p-2 grid grid-cols-6 md:grid-cols-8 gap-1 bg-slate-50 dark:bg-slate-900/50 rounded-b-md">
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
        <footer className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-end items-center gap-3 shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-600">
            Cancel
          </button>
          <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
            Save Note
          </button>
        </footer>
      </div>
    </div>
  );
};

export default AddNoteModal;