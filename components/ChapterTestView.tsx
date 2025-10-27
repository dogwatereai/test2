
import React, { useState, useEffect } from 'react';
import { Course, ReviewProblem, SectionProgress } from '../types';
import * as geminiService from '../services/geminiService';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import LoadingSpinner from './LoadingSpinner';
import CourseContentView from './CourseContentView';
import { PlusCircleIcon } from './icons/PlusCircleIcon';

interface ChapterTestViewProps {
  course: Course;
  chapterIndex: number;
  onBack: () => void;
}

const ChapterTestView: React.FC<ChapterTestViewProps> = ({ course, chapterIndex, onBack }) => {
  const [problems, setProblems] = useState<ReviewProblem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<SectionProgress>({ completed: false, reviewAnswers: {}, annotations: [] });
  const [generationKey, setGenerationKey] = useState(0); // Used to trigger regeneration

  useEffect(() => {
    const fetchProblems = async () => {
      setIsLoading(true);
      setError(null);
      setProblems([]);
      setProgress({ completed: false, reviewAnswers: {}, annotations: [] }); // Reset progress
      try {
        const newProblems = await geminiService.generateChapterTest(course, chapterIndex);
        setProblems(newProblems);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProblems();
  }, [course, chapterIndex, generationKey]);

  const handleRegenerate = () => {
    setGenerationKey(prev => prev + 1);
  };
  
  const chapter = course.chapters[chapterIndex];
  const title = `Test: ${chapter.title}`;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-800">
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Course Outline</span>
        </button>
        <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 truncate px-2" title={title}>
          {title}
        </h1>
        <div className="w-32"></div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          {isLoading && (
            <div className="text-center py-10">
              <LoadingSpinner message="Generating your chapter test..." />
            </div>
          )}

          {error && (
            <div className="text-center py-10 text-red-500">
              <p>Error: {error}</p>
            </div>
          )}

          {!isLoading && !error && problems.length > 0 && (
            <CourseContentView
              key={generationKey}
              content={{ test: problems }}
              progress={progress}
              onProgressChange={(newProgress) => setProgress(prev => ({ ...prev, ...newProgress }))}
              onAskAI={() => {}}
              sourceContext={null}
            />
          )}

          <div className="mt-12 text-center">
            <button
              onClick={handleRegenerate}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg shadow-md hover:bg-blue-600 transition-colors disabled:bg-slate-400"
            >
              <PlusCircleIcon className="w-5 h-5" />
              Generate New Test
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ChapterTestView;
