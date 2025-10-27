import React, { useState, useRef, useEffect } from 'react';
import { StudySheet, Course, CourseProgress, SavedFact } from '../types';
import type { Symbol as LatexSymbol } from '../data/latexSymbols';
import NotesLibrarySidebar from './NotesLibrarySidebar';
import SavedFactsSidebar from './SavedFactsSidebar';
import LatexPad from './LatexPad';
import ParsedMarkdown from './ParsedMarkdown';
import InsertTableModal from './InsertTableModal';
import { PanelLeftCloseIcon } from './icons/PanelLeftCloseIcon';
import { PanelRightCloseIcon } from './icons/PanelRightCloseIcon';
import { EyeIcon } from './icons/EyeIcon';
import { EyeOffIcon } from './icons/EyeOffIcon';
import { TableIcon } from './icons/TableIcon';
import { FolderIcon } from './icons/FolderIcon';

interface StudySheetEditorProps {
  sheet: StudySheet;
  onSave: (sheet: StudySheet) => void;
  onCancel: () => void;
  courses: Course[];
  allProgress: Record<string, CourseProgress>;
}

const StudySheetEditor: React.FC<StudySheetEditorProps> = ({ sheet, onSave, onCancel, courses, allProgress }) => {
  const [title, setTitle] = useState(sheet.title);
  const [content, setContent] = useState(sheet.content);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'notes' | 'facts'>('notes');
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  
  const editorRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (sheet.title === 'Untitled Study Sheet' && sheet.content.includes('# My New Study Sheet')) {
      const titleInput = document.getElementById('sheet-title-input') as HTMLInputElement | null;
      titleInput?.focus();
      titleInput?.select();
    } else {
        editorRef.current?.focus();
    }
  }, [sheet]);

  const handleSave = () => {
    onSave({ ...sheet, title, content, updatedAt: new Date().toISOString() });
  };
  
  const insertTextAtCursor = (textToInsert: string, cursorOffset = 0) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    const { selectionStart, selectionEnd, value } = editor;

    const textBefore = value.substring(0, selectionStart);
    const textAfter = value.substring(selectionEnd);
    
    const newText = textBefore + textToInsert + textAfter;
    setContent(newText);
    
    setTimeout(() => {
        editor.selectionStart = editor.selectionEnd = selectionStart + textToInsert.length - cursorOffset;
    }, 0);
  };
  
  const handleInsertAnnotation = (textToInsert: string) => {
    insertTextAtCursor(`\n${textToInsert}\n`);
  };

  const handleInsertFact = (fact: SavedFact) => {
    const textToInsert = `\n##%${JSON.stringify(fact)}%##\n`;
    insertTextAtCursor(textToInsert);
  };
  
  const handleSymbolClick = (symbol: LatexSymbol) => {
    const editor = editorRef.current;
    if (!editor) return;
    
    const { selectionStart, value } = editor;
    const textBefore = value.substring(0, selectionStart);
    const dollarsBefore = (textBefore.match(/(?<!\\)\$/g) || []).length;
    const isInsideMath = dollarsBefore % 2 !== 0;

    let textToInsert = symbol.latex;
    let cursorOffset = 0;
    
    if (symbol.latex.includes('{}')) {
        cursorOffset = 1; // Move cursor inside the braces
    }
    
    if (!isInsideMath) {
        textToInsert = `$${symbol.latex}$`;
        cursorOffset = cursorOffset > 0 ? cursorOffset + 1 : 1; // Account for trailing '$'
    }
    
    insertTextAtCursor(textToInsert, cursorOffset);
  };
  
  const handleInsertTable = (rows: number, cols: number) => {
    let table = `\n| ${Array(cols).fill('Header').join(' | ')} |\n`;
    table += `| ${Array(cols).fill('---').join(' | ')} |\n`;
    for (let i = 0; i < rows; i++) {
        table += `| ${Array(cols).fill(' ').join(' | ')} |\n`;
    }
    insertTextAtCursor(table);
  };

  const handleInsertFoldableSection = () => {
    const text = `\n::: Title for this section\n\nContent goes here...\n\n:::\n`;
    insertTextAtCursor(text, 26); // Place cursor on "Title for this section"
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900">
        {isTableModalOpen && <InsertTableModal onInsert={handleInsertTable} onClose={() => setIsTableModalOpen(false)} />}
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-between bg-white dark:bg-slate-800 gap-4">
             <input
                id="sheet-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Study Sheet Title"
                className="w-full text-2xl font-bold bg-transparent focus:outline-none text-slate-800 dark:text-slate-100"
            />
            <div className="flex items-center gap-2">
                <button
                    onClick={handleInsertFoldableSection}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400"
                    title="Insert Foldable Section"
                >
                    <FolderIcon className="w-5 h-5" />
                </button>
                <button
                    onClick={() => setIsTableModalOpen(true)}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400"
                    title="Insert Table"
                >
                    <TableIcon className="w-5 h-5" />
                </button>
                <button
                    onClick={() => setShowPreview(p => !p)}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400"
                    title={showPreview ? 'Hide Preview' : 'Show Preview'}
                >
                    {showPreview ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
                <button 
                    onClick={() => setIsSidebarVisible(p => !p)} 
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400"
                    title={isSidebarVisible ? 'Hide Library' : 'Show Library'}
                >
                {isSidebarVisible ? <PanelLeftCloseIcon className="w-5 h-5" /> : <PanelRightCloseIcon className="w-5 h-5" />}
                </button>
            </div>
        </header>

      <div className="flex-1 flex overflow-hidden">
        {isSidebarVisible && (
            <aside className="w-1/3 max-w-sm border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex flex-col">
                <div className="p-2 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex bg-slate-100 dark:bg-slate-900 rounded-md p-1 text-sm">
                        <button onClick={() => setActiveSidebarTab('notes')} className={`flex-1 p-1 rounded-md ${activeSidebarTab === 'notes' ? 'bg-white dark:bg-slate-700 shadow-sm' : 'hover:bg-slate-200 dark:hover:bg-slate-700/50'}`}>Notes</button>
                        <button onClick={() => setActiveSidebarTab('facts')} className={`flex-1 p-1 rounded-md ${activeSidebarTab === 'facts' ? 'bg-white dark:bg-slate-700 shadow-sm' : 'hover:bg-slate-200 dark:hover:bg-slate-700/50'}`}>Facts</button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {activeSidebarTab === 'notes' && <NotesLibrarySidebar courses={courses} allProgress={allProgress} isInsertMode={true} onInsertAnnotation={handleInsertAnnotation}/>}
                    {activeSidebarTab === 'facts' && <SavedFactsSidebar onInsertFact={handleInsertFact} />}
                </div>
            </aside>
        )}
        <main className="flex-1 flex overflow-hidden">
            <div className="flex-1 flex flex-col p-4 gap-4 overflow-y-auto">
                <textarea
                    ref={editorRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Start writing your study sheet... Markdown and LaTeX are supported!"
                    className="flex-1 w-full bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md p-3 font-mono text-sm leading-6 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <LatexPad onSymbolClick={handleSymbolClick} />
            </div>
            {showPreview && (
                <div className="flex-1 border-l border-slate-200 dark:border-slate-700 overflow-y-auto p-6 bg-white dark:bg-slate-800">
                    <div className="prose prose-slate dark:prose-invert max-w-none">
                        <ParsedMarkdown markdown={content} />
                    </div>
                </div>
            )}
        </main>
      </div>
      <footer className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3 shrink-0 bg-white dark:bg-slate-800">
        <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-600">Cancel</button>
        <button onClick={handleSave} className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Save Sheet</button>
      </footer>
    </div>
  );
};

export default StudySheetEditor;