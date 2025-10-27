
import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeBreaks from 'rehype-breaks';
import { PencilIcon } from './icons/PencilIcon';
import { EyeIcon } from './icons/EyeIcon';

interface EditableNoteProps {
  initialContent: string;
  onSave: (newContent: string) => void;
  placeholder: string;
  title: string;
}

const PreviewRenderer: React.FC<{ content: string }> = ({ content }) => {
    const previewRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (previewRef.current && (window as any).MathJax) {
            (window as any).MathJax.typesetPromise([previewRef.current]).catch((err: any) => console.error(err));
        }
    }, [content]);

    return (
        <div ref={previewRef} className="mt-2 p-3 bg-slate-100 dark:bg-slate-700 rounded-md border border-slate-200 dark:border-slate-600">
            <div className="prose prose-sm prose-slate dark:prose-invert max-w-none">
                 <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{content || "..."}</ReactMarkdown>
            </div>
        </div>
    );
};


const EditableNote: React.FC<EditableNoteProps> = ({ initialContent, onSave, placeholder, title }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(initialContent);
  const [showPreview, setShowPreview] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent]);

  useEffect(() => {
    if (contentRef.current && !isEditing && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise([contentRef.current]).catch((err: any) => console.error(err));
    }
  }, [content, isEditing]);
  
  useEffect(() => {
    if (isEditing) {
        textareaRef.current?.focus();
    } else {
        setShowPreview(false); // Hide preview when exiting edit mode
    }
  }, [isEditing]);

  const handleSave = () => {
    onSave(content);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setContent(initialContent);
    setIsEditing(false);
  };

  return (
    <div className={`rounded-lg p-4 shadow-sm ${isEditing ? 'bg-white dark:bg-slate-800' : 'bg-slate-50 dark:bg-slate-900/50'}`}>
      {title && (
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-semibold text-slate-700 dark:text-slate-200">{title}</h4>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 text-sm font-medium text-blue-500 hover:underline"
              >
                <PencilIcon className="w-4 h-4" />
                Edit
              </button>
            )}
          </div>
      )}

      {isEditing ? (
        <div>
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={placeholder}
            rows={6}
            className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {showPreview && <PreviewRenderer content={content} />}
          <div className="flex justify-between items-center mt-2">
             <button
                onClick={() => setShowPreview(p => !p)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md"
            >
                <EyeIcon className="w-4 h-4" />
                {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
            <div className="flex gap-2">
                <button
                onClick={handleCancel}
                className="px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-600"
                >
                Cancel
                </button>
                <button
                onClick={handleSave}
                className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                Save
                </button>
            </div>
          </div>
        </div>
      ) : (
        <div ref={contentRef} className="prose prose-slate dark:prose-invert prose-sm max-w-none">
          {content ? (
            <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{content}</ReactMarkdown>
          ) : (
            <p className="text-slate-400 italic">{placeholder}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default EditableNote;