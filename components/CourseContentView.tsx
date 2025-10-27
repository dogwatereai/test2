
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeBreaks from 'rehype-breaks';
import { CourseSection, ReviewProblem, SectionProgress, ReviewAnswer, Annotation, SavedFact } from '../types';
import { checkAnswer } from '../services/geminiService';
import * as factService from '../services/factService';
import { CheckIcon } from './icons/CheckIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import LoadingSpinner from './LoadingSpinner';
import TextSelectionToolbar from './TextSelectionToolbar';
import AddNoteModal from './AddNoteModal';
import AnnotationManager from './AnnotationManager';
import BookmarkHoverBubble from './BookmarkHoverBubble';
import { useTextSelection } from '../hooks/useTextSelection';
import { applyAnnotations } from '../utils/annotation';


// The component was re-rendering unnecessarily on parent state changes (e.g., updating review problems).
// This caused the ReactMarkdown component to re-render, wiping out the DOM modifications made by MathJax.
// This memoized component isolates the expensive typesetting process, ensuring it only re-runs when the
// actual course content changes, not on every parent re-render.
const MemoizedMarkdownRenderer = React.memo(React.forwardRef<HTMLDivElement, { contentToRender: string, onRender: () => void }>(
  ({ contentToRender, onRender }, ref) => {
    // This effect handles the initial rendering and typesetting. It only re-runs
    // if the actual markdown content string changes.
    useEffect(() => {
      const currentRef = (ref as React.RefObject<HTMLDivElement>)?.current;
      if (currentRef && (window as any).MathJax) {
        (window as any).MathJax.typesetPromise([currentRef])
          .then(onRender)
          .catch((err: any) => console.error('MathJax typeset error:', err));
      } else {
          onRender();
      }
    }, [contentToRender, ref, onRender]);

    return (
      <div ref={ref}>
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{contentToRender}</ReactMarkdown>
        </div>
      </div>
    );
  }
));
MemoizedMarkdownRenderer.displayName = 'MemoizedMarkdownRenderer';


const ReviewProblemComponent: React.FC<{
  problem: ReviewProblem;
  index: number;
  answer: ReviewAnswer | undefined;
  onAnswerChange: (index: number, userAnswer: string) => void;
  onCheckAnswer: (index: number) => void;
  isChecking: boolean;
}> = ({ problem, index, answer, onAnswerChange, onCheckAnswer, isChecking }) => {
  const [showAnswer, setShowAnswer] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (contentRef.current && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise([contentRef.current]).catch((err: any) => console.error(err));
    }
  }, [problem, showAnswer]);

  const statusColor = answer?.status === 'correct' ? 'green' : answer?.status === 'incorrect' ? 'red' : 'slate';

  return (
    <div ref={contentRef} className={`p-4 border-l-4 border-${statusColor}-400 bg-slate-50 dark:bg-slate-900/50 rounded-r-lg`}>
      <div className="prose prose-slate dark:prose-invert max-w-none">
        <p className="font-semibold">Problem {index + 1}:</p>
        <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{problem.question}</ReactMarkdown>
      </div>
      <div className="mt-4">
        <textarea
          value={answer?.userAnswer || ''}
          onChange={(e) => onAnswerChange(index, e.target.value)}
          placeholder="Your answer..."
          rows={4}
          className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex items-center justify-between mt-2">
          <button
            onClick={() => onCheckAnswer(index)}
            disabled={isChecking || !answer?.userAnswer}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-slate-400"
          >
            {isChecking ? <LoadingSpinner message="Checking..." /> : 'Check Answer'}
          </button>
          <button onClick={() => setShowAnswer(!showAnswer)} className="text-sm text-slate-500 hover:underline">
            {showAnswer ? 'Hide' : 'Show'} Correct Answer
          </button>
        </div>
      </div>
      {answer?.status && (
        <div className={`mt-3 p-3 rounded-md text-sm ${answer.status === 'correct' ? 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-200' : 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-200'}`}>
          <p className="font-bold flex items-center gap-2">
            {answer.status === 'correct' ? <CheckIcon className="w-5 h-5" /> : <XCircleIcon className="w-5 h-5" />}
            {answer.status === 'correct' ? 'Correct!' : 'Needs Review'}
          </p>
          <div className="prose prose-sm max-w-none mt-1"><ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{answer.feedback}</ReactMarkdown></div>
        </div>
      )}
      {showAnswer && (
        <div className="mt-3 p-3 bg-slate-100 dark:bg-slate-700 rounded-md">
          <p className="text-sm font-semibold">Correct Answer:</p>
          <div className="prose prose-sm max-w-none"><ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{problem.answer}</ReactMarkdown></div>
        </div>
      )}
    </div>
  );
};

const MemoizedReviewProblemComponent = React.memo(ReviewProblemComponent);

interface ContentProps {
  content: {
    section?: CourseSection;
    test?: ReviewProblem[];
  };
  progress: SectionProgress;
  onProgressChange: (newProgress: Partial<SectionProgress>) => void;
  onAskAI: (selectedText: string) => void;
  sourceContext: { courseTitle: string; chapterTitle: string; sectionTitle: string } | null;
}

const CourseContentView: React.FC<ContentProps> = ({ content, progress, onProgressChange, onAskAI, sourceContext }) => {
  const [checkingProblem, setCheckingProblem] = useState<number | null>(null);
  const [activeAnnotation, setActiveAnnotation] = useState<Annotation | null>(null);
  const [hoveredBookmark, setHoveredBookmark] = useState<{ id: string, note: string } | null>(null);
  const [hoverPosition, setHoverPosition] = useState<{ top: number, left: number } | null>(null);
  
  const contentRef = useRef<HTMLDivElement>(null);

  const { toolbarPosition, getSelectionOffsets, clearSelection } = useTextSelection(contentRef);
  const reviewAnswers = progress.reviewAnswers || {};
  const annotations = progress.annotations || [];
  
  const contentToRender = useMemo(() => {
    return content.section?.content || '';
  }, [content]);

  const addSaveButtons = useCallback(() => {
    if (!contentRef.current || !sourceContext) return;

    const savedFacts = factService.getSavedFacts();
    const savedFactContents = new Set(savedFacts.map(f => f.content));
    
    contentRef.current.querySelectorAll('.theorem-box').forEach(box => {
        // FIX: The `box` element from querySelectorAll is of type `Element`. A type guard is needed to ensure it's an HTMLElement to access the `style` property.
        if (!(box instanceof HTMLElement)) {
          return;
        }

        if (box.querySelector('.save-fact-btn')) return;

        const contentToSave = box.innerHTML;
        const isAlreadySaved = savedFactContents.has(contentToSave);

        const button = document.createElement('button');
        button.className = 'save-fact-btn absolute top-2 right-2 p-1.5 text-slate-500 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors z-10';
        button.setAttribute('aria-label', 'Save Fact');
        button.title = 'Save Fact';
        
        if (isAlreadySaved) {
            button.disabled = true;
            button.innerHTML = 'Saved';
            button.className += ' text-green-500 text-xs font-bold px-2';
        } else {
            button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>`;
            button.onclick = () => {
                const newFact: SavedFact = {
                    id: `fact-${Date.now()}`,
                    content: contentToSave,
                    source: sourceContext
                };
                factService.saveFact(newFact);
                button.innerHTML = 'Saved!';
                button.className += ' text-green-500 text-xs font-bold px-2';
                button.disabled = true;
            };
        }
        
        box.style.position = 'relative';
        box.prepend(button);
    });
  }, [sourceContext]);
  
  useEffect(() => {
    if (contentRef.current) {
        applyAnnotations(contentRef.current, annotations);
    }
  }, [annotations]);
  
  useEffect(() => {
    const container = contentRef.current;
    if (!container) return;
    
    const handleMouseOver = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        const wrapper = target.closest('.highlight-note');
        if (wrapper instanceof HTMLElement && wrapper.dataset.annotationId) {
            const annotation = annotations.find(a => a.id === wrapper?.dataset.annotationId);
            if (annotation && annotation.note) {
                const rect = wrapper.getBoundingClientRect();
                setHoverPosition({ top: rect.top, left: rect.left + rect.width / 2 });
                setHoveredBookmark({ id: annotation.id, note: annotation.note });
            }
        }
    };
    const handleMouseOut = () => setHoveredBookmark(null);
    
    container.addEventListener('mouseover', handleMouseOver);
    container.addEventListener('mouseout', handleMouseOut);
    return () => {
        container.removeEventListener('mouseover', handleMouseOver);
        container.removeEventListener('mouseout', handleMouseOut);
    };
  }, [annotations]);


  const handleAnswerChange = useCallback((index: number, userAnswer: string) => {
    onProgressChange({ reviewAnswers: { ...reviewAnswers, [index]: { ...reviewAnswers[index], userAnswer, status: null } } });
  }, [onProgressChange, reviewAnswers]);

  const handleCheckAnswer = useCallback(async (index: number) => {
    const problem = (content.section?.reviewProblems || content.test!)[index];
    const userAnswer = reviewAnswers[index]?.userAnswer;
    if (!userAnswer) return;

    setCheckingProblem(index);
    try {
      const result = await checkAnswer(problem.question, problem.answer, userAnswer);
      onProgressChange({
        reviewAnswers: {
          ...reviewAnswers,
          [index]: { ...reviewAnswers[index], status: result.isCorrect ? 'correct' : 'incorrect', feedback: result.feedback }
        }
      });
    } catch (e) {
      const errorFeedback = e instanceof Error ? e.message : 'An unknown error occurred';
      onProgressChange({
        reviewAnswers: {
          ...reviewAnswers,
          [index]: { ...reviewAnswers[index], status: 'incorrect', feedback: errorFeedback }
        }
      });
    } finally {
      setCheckingProblem(null);
    }
  }, [content, onProgressChange, reviewAnswers]);
  
  const handleAnnotationsChange = (newAnnotations: Annotation[]) => {
    onProgressChange({ annotations: newAnnotations });
  };

  const handleHighlight = (color: 'yellow' | 'green' | 'blue' | 'pink') => {
    const selection = getSelectionOffsets();
    if (selection) {
      const newAnnotation: Annotation = {
        id: `ann-${Date.now()}`,
        type: 'highlight',
        text: selection.text,
        selector: { start: selection.start, end: selection.end },
        color,
      };
      handleAnnotationsChange([...annotations, newAnnotation]);
    }
    clearSelection();
  };

  const handleBookmark = () => {
    const selection = getSelectionOffsets();
    if (selection) {
      const newAnnotation: Annotation = {
        id: `ann-${Date.now()}`,
        type: 'bookmark',
        text: selection.text,
        selector: { start: selection.start, end: selection.end },
        note: '',
      };
      setActiveAnnotation(newAnnotation);
    }
    clearSelection();
  };

  const handleSaveNote = (note: string) => {
    if (activeAnnotation) {
        if (annotations.some(a => a.id === activeAnnotation.id)) {
            handleAnnotationsChange(annotations.map(a => a.id === activeAnnotation.id ? { ...a, note } : a));
        } else {
            handleAnnotationsChange([...annotations, { ...activeAnnotation, note }]);
        }
    }
    setActiveAnnotation(null);
  };
  
  const handleDeleteAnnotation = (id: string) => {
    handleAnnotationsChange(annotations.filter(a => a.id !== id));
  }

  const handleEditNote = (annotation: Annotation) => {
    setActiveAnnotation(annotation);
  }

  const handleAskAIWithSelection = () => {
    const selection = getSelectionOffsets();
    if (selection) {
      onAskAI(selection.text);
    }
    clearSelection();
  };

  const problems = content.section?.reviewProblems || content.test;

  return (
    <div>
        {toolbarPosition && (
            <TextSelectionToolbar
                position={toolbarPosition}
                onHighlight={handleHighlight}
                onBookmark={handleBookmark}
                onAskAI={handleAskAIWithSelection}
            />
        )}
        {activeAnnotation && activeAnnotation.type === 'bookmark' && (
            <AddNoteModal
                bookmarkedText={activeAnnotation.text}
                initialNote={activeAnnotation.note}
                onSave={handleSaveNote}
                onClose={() => setActiveAnnotation(null)}
            />
        )}
        {hoveredBookmark && hoverPosition && (
            <BookmarkHoverBubble noteContent={hoveredBookmark.note} position={hoverPosition} />
        )}
      
      {contentToRender && (
        <MemoizedMarkdownRenderer ref={contentRef} contentToRender={contentToRender} onRender={addSaveButtons} />
      )}

      {problems && problems.length > 0 && (
        <div className="mt-10">
          <h2 className="text-2xl font-bold border-b border-slate-300 dark:border-slate-600 pb-2 mb-6">
            {content.section ? 'Review Problems' : 'Test Problems'}
          </h2>
          <div className="space-y-6">
            {problems.map((problem, index) => (
              <MemoizedReviewProblemComponent
                key={index}
                problem={problem}
                index={index}
                answer={reviewAnswers[index]}
                onAnswerChange={handleAnswerChange}
                onCheckAnswer={handleCheckAnswer}
                isChecking={checkingProblem === index}
              />
            ))}
          </div>
        </div>
      )}
      
      {content.section && (
        <AnnotationManager
            annotations={annotations}
            onDelete={handleDeleteAnnotation}
            onEditNote={handleEditNote}
            onAnnotationsChange={handleAnnotationsChange}
        />
      )}
    </div>
  );
};

export default CourseContentView;