import React from 'react';
import { StudySheet } from '../types';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { PencilIcon } from './icons/PencilIcon';
import ParsedMarkdown from './ParsedMarkdown';

interface StudySheetViewProps {
  sheet: StudySheet;
  onEdit: () => void;
  onBack: () => void;
}

const StudySheetView: React.FC<StudySheetViewProps> = ({ sheet, onEdit, onBack }) => {
  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-800">
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Back to List</span>
        </button>
        <div className="text-center overflow-hidden">
          <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 truncate px-2" title={sheet.title}>
            {sheet.title}
          </h1>
        </div>
        <div className="w-auto flex items-center justify-end">
          <button
            onClick={onEdit}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
          >
            <PencilIcon className="w-4 h-4" />
            Edit
          </button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="max-w-4xl mx-auto prose prose-slate dark:prose-invert">
          <ParsedMarkdown markdown={sheet.content} />
        </div>
      </main>
    </div>
  );
};

export default StudySheetView;