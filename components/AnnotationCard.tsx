
import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeBreaks from 'rehype-breaks';
import { Annotation } from '../types';
import { HighlightIcon } from './icons/HighlightIcon';
import { BookIcon } from './icons/BookIcon';
import { CommentIcon } from './icons/CommentIcon';
import { TrashIcon } from './icons/TrashIcon';
import { PencilIcon } from './icons/PencilIcon';

interface AnnotationCardProps {
  annotation: Annotation;
  context: { sectionTitle: string };
  onDelete?: () => void;
  onEdit?: () => void;
  isEmbedded?: boolean;
  isCollapsible?: boolean;
}

const AnnotationCard: React.FC<AnnotationCardProps> = ({ annotation, context, onDelete, onEdit, isEmbedded = false, isCollapsible = false }) => {

  const renderControls = () => {
    if (isEmbedded) return null;
    return (
        <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {(annotation.type === 'bookmark' || annotation.type === 'section') && onEdit &&
                <button onClick={onEdit} className="p-1.5 text-slate-500 hover:text-blue-500 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Edit note"><PencilIcon className="w-4 h-4" /></button>
            }
            {onDelete &&
                <button onClick={onDelete} className="p-1.5 text-slate-500 hover:text-red-500 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700" aria-label="Delete annotation"><TrashIcon className="w-4 h-4" /></button>
            }
        </div>
    );
  };
  
  const getIconForType = () => {
    switch (annotation.type) {
        case 'highlight': return <HighlightIcon className="w-5 h-5 text-slate-500 dark:text-slate-400 flex-shrink-0" />;
        case 'bookmark': return <BookIcon className="w-5 h-5 text-amber-600 dark:text-amber-500 flex-shrink-0" />;
        case 'section': return <CommentIcon className="w-5 h-5 text-blue-600 dark:text-blue-500 flex-shrink-0" />;
        default: return null;
    }
  };
  
  const getTitleForType = () => {
      switch(annotation.type) {
          case 'highlight': return 'Highlight';
          case 'bookmark': return 'Bookmark';
          case 'section': return 'Section Note';
          default: return 'Note';
      }
  };

  const CardContent = () => {
    if (annotation.type === 'highlight') {
      return (
          <div className={`group relative bg-white dark:bg-slate-800 rounded-lg shadow-sm border-l-4 border-${annotation.color}-400`}>
              <div className="p-4">
              <div className="flex items-center mb-2">
                  {getIconForType()}
                  <div className="ml-3">
                  <h4 className="font-bold text-slate-800 dark:text-slate-100">{getTitleForType()}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">From: {context.sectionTitle}</p>
                  </div>
              </div>
              <div className={`p-3 mt-1 rounded-md bg-${annotation.color}-50 dark:bg-${annotation.color}-900/20`}>
                  <p className="italic text-slate-700 dark:text-slate-300 text-sm">"{annotation.text}"</p>
              </div>
              </div>
              {renderControls()}
          </div>
      );
    }
    
    const borderColor = annotation.type === 'bookmark' ? 'border-amber-500' : 'border-blue-500';
    return (
        <div className={`group relative p-4 bg-white dark:bg-slate-800/50 rounded-lg shadow-sm border-l-4 ${borderColor}`}>
            <div className="flex items-center mb-3">
                {getIconForType()}
                 <div className="ml-3">
                    <h4 className="font-bold text-slate-800 dark:text-slate-100">{getTitleForType()}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">From: {context.sectionTitle}</p>
                </div>
            </div>

            <div className="flex-1">
                {annotation.type === 'bookmark' && (
                    <p className="italic text-slate-600 dark:text-slate-300 text-sm border-l-2 border-amber-500/50 pl-2 mb-3">"{annotation.text}"</p>
                )}
                
                {(annotation.note || annotation.type === 'section') && (
                     <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 prose prose-sm max-w-none text-slate-700 dark:text-slate-200">
                        <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{annotation.type === 'section' ? annotation.text : annotation.note}</ReactMarkdown>
                    </div>
                )}
            </div>
            {renderControls()}
        </div>
    );
  };
  
  if (isCollapsible) {
      return (
          <details className="!my-4 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-900/50 open:shadow-md">
              <summary className="p-3 cursor-pointer text-sm font-semibold flex items-center gap-3 text-slate-600 dark:text-slate-300">
                  {getIconForType()} {getTitleForType()}
              </summary>
              <div className="p-3 border-t border-slate-200 dark:border-slate-700">
                  <CardContent />
              </div>
          </details>
      );
  }

  return <CardContent />;
};

export default AnnotationCard;