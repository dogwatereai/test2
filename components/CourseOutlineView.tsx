import React, { useState, useRef, useEffect } from 'react';
import { Course, CourseProgress, SectionProgress } from '../types';
import type { SelectedSection } from './CourseView';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { BookIcon } from './icons/BookIcon';
import { ListIcon } from './icons/ListIcon';
import { PlusCircleIcon } from './icons/PlusCircleIcon';
import { FlashcardIcon } from './icons/FlashcardIcon';
import { TestIcon } from './icons/TestIcon';
import AddContentBox from './AddContentBox';
// FIX: The `View` type is exported from `App.tsx`, not `CourseView.tsx`.
import type { View } from '../App';

interface CourseOutlineViewProps {
  course: Course;
  progress: CourseProgress;
  setProgress: React.Dispatch<React.SetStateAction<CourseProgress>>;
  onSelectSection: (section: SelectedSection) => void;
  onBack: () => void;
  onShowDefinitions: () => void;
  progressPercentage: number;
  completedSections: number;
  totalSections: number;
  onNavigate: (view: View) => void;
  onCourseUpdate: (updatedCourse: Course) => void;
}

const CourseOutlineView: React.FC<CourseOutlineViewProps> = ({
  course,
  progress,
  setProgress,
  onSelectSection,
  onBack,
  onShowDefinitions,
  progressPercentage,
  completedSections,
  totalSections,
  onNavigate,
  onCourseUpdate,
}) => {
  
  const handleProgressChange = (chapterTitle: string, sectionTitle: string, value: Partial<SectionProgress>) => {
    setProgress(prev => {
        const newProgress = JSON.parse(JSON.stringify(prev)); // deep copy for safety
        if (!newProgress.chapters[chapterTitle]) {
            newProgress.chapters[chapterTitle] = {};
        }
        newProgress.chapters[chapterTitle][sectionTitle] = {
            ...(newProgress.chapters[chapterTitle][sectionTitle] || { completed: false, annotations: [] }),
            ...value
        };
        return newProgress;
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900">
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0 bg-white dark:bg-slate-800">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Back</span>
        </button>
        <div className="text-center overflow-hidden">
          <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 truncate px-2" title={course.title}>
            {course.title}
          </h1>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={onShowDefinitions} className="flex items-center space-x-2 p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700">
            <ListIcon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            <span className="hidden sm:inline text-sm font-medium text-slate-700 dark:text-slate-200">Definitions</span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6">
            {/* Progress Section */}
            <div className="mb-8 border-b border-slate-200 dark:border-slate-700 pb-6">
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Overall Progress</h2>
                <span className="text-lg font-bold text-blue-500 dark:text-blue-400">{progressPercentage}%</span>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                You've completed {completedSections} of {totalSections} sections. Keep going!
              </p>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                <div
                  className="bg-blue-500 h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
            </div>

            <h2 className="text-2xl font-semibold mb-6 text-slate-800 dark:text-slate-200">Course Outline</h2>
            <ul className="space-y-6">
              {course.chapters.map((chapter, chapterIdx) => (
                <li key={chapterIdx}>
                  <div className="flex justify-between items-center mb-3 px-3">
                    <h3 className="font-bold text-lg text-slate-700 dark:text-slate-300">{`Chapter ${chapterIdx + 1}: ${chapter.title}`}</h3>
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => onNavigate({ name: 'flashcards', course, chapterIndex: chapterIdx })}
                        className="flex items-center gap-1.5 p-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors"
                        title="Study Flashcards"
                      >
                        <FlashcardIcon className="w-4 h-4" />
                        <span className="hidden sm:inline">Flashcards</span>
                      </button>
                      <button 
                        onClick={() => onNavigate({ name: 'chapterTest', course, chapterIndex: chapterIdx })}
                        className="flex items-center gap-1.5 p-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors"
                        title="Take Chapter Test"
                      >
                        <TestIcon className="w-4 h-4" />
                        <span className="hidden sm:inline">Test</span>
                      </button>
                    </div>
                  </div>
                  <ul className="space-y-1 border-l-2 border-slate-200 dark:border-slate-700 ml-3">
                    {chapter.sections.map((section, sectionIdx) => {
                      const sectionProgress = progress.chapters?.[chapter.title]?.[section.title];
                      return (
                        <li key={sectionIdx} className="flex items-center gap-2 pl-3">
                          <input
                            type="checkbox"
                            id={`cb-${chapterIdx}-${sectionIdx}`}
                            checked={sectionProgress?.completed || false}
                            onChange={(e) => handleProgressChange(chapter.title, section.title, { completed: e.target.checked })}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600 cursor-pointer"
                          />
                          <button
                            onClick={() => onSelectSection({ type: 'section', chapterIndex: chapterIdx, sectionIndex: sectionIdx })}
                            className={`flex-1 text-left px-3 py-2 rounded-md text-sm transition-colors ${
                              (sectionProgress?.completed)
                                ? 'line-through text-slate-500'
                                : 'text-slate-600 dark:text-slate-300'
                              } hover:bg-slate-100 dark:hover:bg-slate-700`}
                          >
                            {section.title}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
              <li>
                  <div className="mt-6 p-3 rounded-md bg-slate-100 dark:bg-slate-700/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <button onClick={() => onSelectSection({ type: 'test' })} className="w-full sm:w-auto text-left text-sm font-semibold transition-colors flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-blue-500 dark:hover:text-blue-400">
                          <BookIcon className="w-4 h-4" /> Final Practice Test
                      </button>
                      <button onClick={() => onNavigate({ name: 'practice', course, context: { type: 'course' } })} className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-white dark:bg-slate-700 text-blue-500 dark:text-blue-400 text-sm font-semibold rounded-md shadow-sm hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors">
                           <PlusCircleIcon className="w-4 h-4" /> Generate New Test
                      </button>
                  </div>
              </li>
            </ul>
          </div>
          
          <div className="mt-8">
            <AddContentBox course={course} onCourseUpdate={onCourseUpdate} />
          </div>

        </div>
      </main>
    </div>
  );
};

export default CourseOutlineView;