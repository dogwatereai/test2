
import React, { useState, useEffect } from 'react';
import { XIcon } from './icons/XIcon';

interface InsertTableModalProps {
  onInsert: (rows: number, cols: number) => void;
  onClose: () => void;
}

const InsertTableModal: React.FC<InsertTableModalProps> = ({ onInsert, onClose }) => {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(2);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleInsertClick = () => {
    onInsert(rows, cols);
    onClose();
  };
  
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleInsertClick();
  };

  return (
    <div className="fixed inset-0 bg-slate-900 bg-opacity-75 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-sm">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Insert Table</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Close">
            <XIcon className="w-5 h-5" />
          </button>
        </header>
        <form onSubmit={handleFormSubmit}>
            <main className="p-6 space-y-4">
            <div>
                <label htmlFor="columns" className="block text-sm font-medium text-slate-700 dark:text-slate-200">Columns</label>
                <input
                type="number"
                id="columns"
                value={cols}
                onChange={(e) => setCols(Math.max(1, parseInt(e.target.value, 10)))}
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500"
                min="1"
                required
                />
            </div>
            <div>
                <label htmlFor="rows" className="block text-sm font-medium text-slate-700 dark:text-slate-200">Rows</label>
                <input
                type="number"
                id="rows"
                value={rows}
                onChange={(e) => setRows(Math.max(1, parseInt(e.target.value, 10)))}
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500"
                min="1"
                required
                />
            </div>
            </main>
            <footer className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-end items-center gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-600">
                Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                Insert Table
            </button>
            </footer>
        </form>
      </div>
    </div>
  );
};

export default InsertTableModal;
