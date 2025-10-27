
import React, { useState, useEffect } from 'react';
import { Course, ReviewProblem, SectionProgress } from '../types';
import * as geminiService from '../services/geminiService';
import { View } from '../App';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import LoadingSpinner from './LoadingSpinner';
import CourseContentView from './CourseContentView';
import { PlusCircleIcon } from './icons/PlusCircleIcon';

interface PracticeViewProps {
  course: Course;
  context: { type: 'section'; chapterIndex: number; sectionIndex: number; sectionTitle: string } | { type: 'course' };
  onBack: () => void;
}

const PracticeView: React.FC<PracticeViewProps> = ({ course, context, onBack }) => {
  const [problems, setProblems] = useState<ReviewProblem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<SectionProgress>({ completed: false, reviewAnswers: {}, annotations: [] });

  // Dummy function to satisfy CourseContentView prop, not used in this context
  const handleAskAI = (text: string) => {
    // This function is a prop for CourseContentView but has no action in this practice context.
  };

  const fetchProblems = async () => {
    setIsLoading(true);
    setError(null);
    try {
      let newProblems: ReviewProblem[];
      if (context.type === 'section') {
        const section = course.chapters[context.chapterIndex].sections[context.sectionIndex];
        newProblems = await geminiService.generatePracticeProblems(section.title, section.content);
      } else {
        newProblems = await geminiService.generatePracticeTest(course);
      }
      setProblems(prev => [...prev, ...newProblems]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course, context]);

  const title = context.type === 'section'
    ? `Practice for: ${context.sectionTitle}`
    : `Practice Test for: ${course.title}`;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-800">
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Back</span>
        </button>
        <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 truncate px-2" title={title}>
          {title}
        </h1>
        <div className="w-20"></div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          {problems.length > 0 && (
            <CourseContentView
              content={{ test: problems }}
              progress={progress}
              onProgressChange={(newProgress) => setProgress(prev => ({ ...prev, ...newProgress }))}
              onAskAI={handleAskAI}
              sourceContext={null}
            />
          )}

          {isLoading && (
            <div className="text-center py-10">
              <LoadingSpinner message="Generating problems..." />
            </div>
          )}

          {error && (
            <div className="text-center py-10 text-red-500">
              <p>Error: {error}</p>
            </div>
          )}

          <div className="mt-12 text-center">
            <button
              onClick={fetchProblems}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg shadow-md hover:bg-blue-600 transition-colors disabled:bg-slate-400"
            >
              <PlusCircleIcon className="w-5 h-5" />
              {problems.length > 0 ? 'Generate More' : 'Generate Problems'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PracticeView;
