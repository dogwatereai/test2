import React, { useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { Annotation } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { PencilIcon } from './icons/PencilIcon';
import EditableNote from './EditableNote';

interface AnnotationManagerProps {
  annotations: Annotation[];
  onDelete: (id: string) => void;
  onEditNote: (annotation: Annotation) => void;
  onAnnotationsChange: (newAnnotations: Annotation[]) => void;
}

const AnnotationManager: React.FC<AnnotationManagerProps> = ({ annotations, onDelete, onEditNote, onAnnotationsChange }) => {
  const bookmarks = annotations.filter(ann => ann.type === 'bookmark');
  const highlights = annotations.filter(ann => ann.type === 'highlight');
  const sectionNote = annotations.find(ann => ann.type === 'section');
  
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current && (window as any).MathJax) {
        (window as any).MathJax.typesetPromise([contentRef.current]).catch((err: any) => console.error(err));
    }
  }, [annotations]);
  
  const handleSaveSectionNotes = (newContent: string) => {
    const existingNoteIndex = annotations.findIndex(a => a.type === 'section');
    let newAnnotations = [...annotations];

    if (existingNoteIndex > -1) {
        if (newContent.trim() === '') {
            newAnnotations.splice(existingNoteIndex, 1);
        } else {
            newAnnotations[existingNoteIndex] = { ...newAnnotations[existingNoteIndex], text: newContent };
        }
    } else if (newContent.trim() !== '') {
        const newSectionNote: Annotation = {
            id: `ann-section-${Date.now()}`,
            type: 'section',
            text: newContent,
        };
        newAnnotations.push(newSectionNote);
    }
    onAnnotationsChange(newAnnotations);
  };


  return (
    <div ref={contentRef} className="mt-12">
      <h2 className="text-2xl font-bold border-b border-slate-300 dark:border-slate-600 pb-2 mb-6">
        My Study Notes
      </h2>
      
      <div className="mb-8">
        <EditableNote
            title="General Section Notes"
            initialContent={sectionNote?.text || ''}
            onSave={handleSaveSectionNotes}
            placeholder="Add your general notes, summaries, or questions for this section here..."
        />
      </div>

      {(bookmarks.length > 0 || highlights.length > 0) && (
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
           <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-4">My Annotations</h3>
        
          {bookmarks.length > 0 && (
            <div className="mb-8">
              <h4 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">Bookmarks</h4>
              <ul className="space-y-4">
                {bookmarks.map(ann => (
                  <li key={ann.id} className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-md border-l-4 border-amber-400 dark:border-amber-500 flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <p className="italic text-slate-600 dark:text-slate-300 text-sm border-l-2 border-amber-500 pl-2 mb-2">
                        "{ann.text}"
                      </p>
                      {ann.note && (
                        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-600 prose prose-sm max-w-none text-slate-700 dark:text-slate-200">
                            <ReactMarkdown rehypePlugins={[rehypeRaw]}>{ann.note}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => onEditNote(ann)} className="p-1.5 text-slate-500 hover:text-blue-500 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors" aria-label="Edit note">
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button onClick={() => onDelete(ann.id)} className="p-1.5 text-slate-500 hover:text-red-500 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors" aria-label="Delete annotation">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {highlights.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">Highlights</h4>
              <ul className="space-y-4">
                {highlights.map(ann => (
                  <li key={ann.id} className={`p-3 bg-slate-50 dark:bg-slate-900/50 rounded-md border-l-4 border-${ann.color}-400 flex justify-between items-start gap-4`}>
                    <div className="flex-1">
                      <p className={`italic text-slate-600 dark:text-slate-300 text-sm`}>
                        "{ann.text}"
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => onDelete(ann.id)} className="p-1.5 text-slate-500 hover:text-red-500 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors" aria-label="Delete annotation">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {annotations.length === 0 && (
         <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">
          Select text in the content above to highlight or add a bookmarked note. Your notes and annotations for this section will appear here.
        </p>
      )}

    </div>
  );
};

export default AnnotationManager;