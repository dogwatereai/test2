
import React, { useState, useMemo, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeBreaks from 'rehype-breaks';
// FIX: Import MathematicalDefinition to correctly type the definitions from the course object.
import { Course, Flashcard, MathematicalDefinition } from '../types';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';

interface FlashcardViewProps {
  course: Course;
  chapterIndex: number;
  onBack: () => void;
}

const FlashcardView: React.FC<FlashcardViewProps> = ({ course, chapterIndex, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const cardContentRef = useRef<HTMLDivElement>(null);

  const chapter = course.chapters[chapterIndex];
  
  const flashcards = useMemo<Flashcard[]>(() => {
    const chapterDefinitions = course.definitions?.[chapter.title] ?? {};
    const cards = Object.values(chapterDefinitions)
        .flat()
        // FIX: Explicitly type `def` as MathematicalDefinition to resolve the 'unknown' type error.
        .map((def: MathematicalDefinition) => ({ term: def.term, definition: def.definition }));
    return cards;
  }, [course.definitions, chapter.title]);

  const currentCard = flashcards[currentIndex];

  useEffect(() => {
    setIsFlipped(false);
  }, [currentIndex]);
  
  useEffect(() => {
    if (cardContentRef.current && (window as any).MathJax) {
        (window as any).MathJax.typesetPromise([cardContentRef.current]).catch((err: any) => console.error(err));
    }
  }, [currentCard, isFlipped]);


  const goToNext = () => {
    setCurrentIndex(prev => (prev + 1) % flashcards.length);
  };

  const goToPrev = () => {
    setCurrentIndex(prev => (prev - 1 + flashcards.length) % flashcards.length);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === ' ') {
      e.preventDefault();
      setIsFlipped(prev => !prev);
    } else if (e.key === 'ArrowRight') {
      goToNext();
    } else if (e.key === 'ArrowLeft') {
      goToPrev();
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 dark:bg-slate-900">
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0 bg-white dark:bg-slate-800">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Course Outline</span>
        </button>
        <div className="text-center overflow-hidden">
             <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 truncate px-2" title={chapter.title}>
               Flashcards: {chapter.title}
             </h1>
        </div>
        <div className="w-32"></div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center p-4" onKeyDown={handleKeyDown} tabIndex={0}>
        {flashcards.length === 0 ? (
          <div className="text-center">
            <h2 className="text-xl font-semibold">No Flashcards Available</h2>
            <p className="text-slate-500 dark:text-slate-400">No key definitions were found for this chapter.</p>
          </div>
        ) : (
          <>
            <div className="w-full max-w-2xl aspect-[16/9] [perspective:1000px]">
                <div
                    className={`relative w-full h-full text-center transition-transform duration-500 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}
                    onClick={() => setIsFlipped(prev => !prev)}
                >
                    {/* Front */}
                    <div className="absolute w-full h-full [backface-visibility:hidden] bg-white dark:bg-slate-800 rounded-lg shadow-xl flex items-center justify-center p-6 cursor-pointer">
                        <div ref={!isFlipped ? cardContentRef : null} className="prose prose-xl dark:prose-invert">
                            <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{currentCard.term}</ReactMarkdown>
                        </div>
                    </div>
                    {/* Back */}
                    <div className="absolute w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] bg-blue-50 dark:bg-slate-700 rounded-lg shadow-xl flex items-center justify-center p-6 cursor-pointer overflow-y-auto">
                         <div ref={isFlipped ? cardContentRef : null} className="prose dark:prose-invert">
                            <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{currentCard.definition}</ReactMarkdown>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-6 text-center text-slate-500 dark:text-slate-400">
              Card {currentIndex + 1} of {flashcards.length}
            </div>
            <div className="mt-4 flex items-center justify-center space-x-4">
              <button onClick={goToPrev} className="p-3 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors">
                <ChevronLeftIcon className="w-6 h-6" />
              </button>
              <button onClick={() => setIsFlipped(prev => !prev)} className="px-6 py-3 bg-white dark:bg-slate-700 rounded-lg shadow-md hover:bg-slate-100 dark:hover:bg-slate-600 font-semibold">
                Flip Card
              </button>
              <button onClick={goToNext} className="p-3 bg-white dark:bg-slate-700 rounded-full shadow-md hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors">
                <ChevronRightIcon className="w-6 h-6" />
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-400">Use arrow keys to navigate and spacebar to flip.</p>
          </>
        )}
      </main>
    </div>
  );
};

export default FlashcardView;