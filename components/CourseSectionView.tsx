
import React, { useMemo, useCallback, useState } from 'react';
import { Course, CourseProgress, SectionProgress } from '../types';
import type { SelectedSection } from './CourseView';
import CourseContentView from './CourseContentView';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { View } from '../App';
import { ListIcon } from './icons/ListIcon';
import { PlusCircleIcon } from './icons/PlusCircleIcon';
import { CalculatorIcon } from './icons/CalculatorIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import LoadingSpinner from './LoadingSpinner';
import * as geminiService from '../services/geminiService';

interface CourseSectionViewProps {
  course: Course;
  selectedSection: SelectedSection;
  progress: CourseProgress;
  setProgress: (updater: React.SetStateAction<CourseProgress>) => void;
  onBack: () => void;
  onNavigateToSection: (section: SelectedSection) => void;
  onNavigate: (view: View) => void;
  onShowDefinitions: () => void;
  onAskAI: (selectedText: string) => void;
  onToggleScratchpad: () => void;
  onCourseUpdate: (updatedCourse: Course) => void;
}

const CourseSectionView: React.FC<CourseSectionViewProps> = ({
  course,
  selectedSection,
  progress,
  setProgress,
  onBack,
  onNavigateToSection,
  onNavigate,
  onShowDefinitions,
  onAskAI,
  onToggleScratchpad,
  onCourseUpdate,
}) => {
  const [isFixingFormat, setIsFixingFormat] = useState(false);

  const { content, title, chapterTitle, sectionTitle, isTestView, sectionContext, sourceContext } = useMemo(() => {
    if (selectedSection.type === 'section') {
      const chapter = course.chapters[selectedSection.chapterIndex];
      const section = chapter.sections[selectedSection.sectionIndex];
      return {
        content: { section },
        title: section.title,
        chapterTitle: chapter.title,
        sectionTitle: section.title,
        isTestView: false,
        sectionContext: {
          type: 'section' as const,
          chapterIndex: selectedSection.chapterIndex,
          sectionIndex: selectedSection.sectionIndex,
          sectionTitle: section.title,
        },
        sourceContext: {
            courseTitle: course.title,
            chapterTitle: chapter.title,
            sectionTitle: section.title,
        }
      };
    }
    return {
      content: { test: course.practiceTest },
      title: 'Final Practice Test',
      chapterTitle: null,
      sectionTitle: null,
      isTestView: true,
      sectionContext: null,
      sourceContext: null,
    };
  }, [course, selectedSection]);

  const { previousSection, nextSection } = useMemo(() => {
    const flatSections: SelectedSection[] = [];
    course.chapters.forEach((chapter, chapterIndex) => {
      chapter.sections.forEach((section, sectionIndex) => {
        flatSections.push({ type: 'section', chapterIndex, sectionIndex });
      });
    });
    flatSections.push({ type: 'test' });

    const currentIndex = flatSections.findIndex(sec => {
      if (sec.type === 'test' && selectedSection.type === 'test') {
        return true;
      }
      if (sec.type === 'section' && selectedSection.type === 'section') {
        return sec.chapterIndex === selectedSection.chapterIndex && sec.sectionIndex === selectedSection.sectionIndex;
      }
      return false;
    });

    if (currentIndex === -1) {
      return { previousSection: null, nextSection: null };
    }

    const previous = currentIndex > 0 ? flatSections[currentIndex - 1] : null;
    const next = currentIndex < flatSections.length - 1 ? flatSections[currentIndex - 1] : null;

    return { previousSection: previous, nextSection: next };
  }, [course, selectedSection]);


  const currentProgress = useMemo(() => {
    if (isTestView) {
      return progress.practiceTest || { completed: false, annotations: [] };
    }
    if (chapterTitle && sectionTitle) {
      return progress.chapters?.[chapterTitle]?.[sectionTitle] || { completed: false, annotations: [] };
    }
    return { completed: false, annotations: [] };
  }, [progress, chapterTitle, sectionTitle, isTestView]);


  const onProgressChange = useCallback((newProgress: Partial<SectionProgress>) => {
    setProgress(prev => {
      const newCourseProgress = JSON.parse(JSON.stringify(prev)); // Deep copy to avoid mutation issues

      if (isTestView) {
        newCourseProgress.practiceTest = {
          ...(newCourseProgress.practiceTest || { completed: false }),
          ...newProgress
        };
      } else if (chapterTitle && sectionTitle) {
        if (!newCourseProgress.chapters) {
          newCourseProgress.chapters = {};
        }
        if (!newCourseProgress.chapters[chapterTitle]) {
          newCourseProgress.chapters[chapterTitle] = {};
        }
        newCourseProgress.chapters[chapterTitle][sectionTitle] = {
          ...(newCourseProgress.chapters[chapterTitle][sectionTitle] || { completed: false, annotations: [] }),
          ...newProgress,
        };
      }
      return newCourseProgress;
    });
  }, [setProgress, isTestView, chapterTitle, sectionTitle]);

  const handleGeneratePractice = () => {
    if (sectionContext) {
      onNavigate({ name: 'practice', course, context: sectionContext });
    }
  };

  const handleFixFormat = async () => {
    if (selectedSection.type !== 'section' || !content.section) return;
    setIsFixingFormat(true);
    try {
        const fixedContent = await geminiService.fixContentFormatting(content.section.content);
        
        const updatedCourse = JSON.parse(JSON.stringify(course)); // Deep copy
        updatedCourse.chapters[selectedSection.chapterIndex].sections[selectedSection.sectionIndex].content = fixedContent;
        onCourseUpdate(updatedCourse);

    } catch (e) {
        console.error("Failed to fix formatting", e);
        // Optionally, show an error to the user
    } finally {
        setIsFixingFormat(false);
    }
  };


  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-800">
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Course Outline</span>
        </button>
        <div className="text-center overflow-hidden">
          <h1 className="text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-100 truncate px-2" title={title}>
            {title}
          </h1>
        </div>
        <div className="w-auto flex items-center justify-end space-x-1 sm:space-x-2">
          {!isTestView && (
            <>
              <button
                onClick={handleFixFormat}
                disabled={isFixingFormat}
                className="flex items-center space-x-1 text-sm p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                title="Fix Formatting"
              >
                {isFixingFormat ? <LoadingSpinner size="sm" message={null} /> : <SparklesIcon className="w-4 h-4" />}
                <span className="hidden sm:inline">Fix Format</span>
              </button>
              <button
                onClick={onShowDefinitions}
                className="flex items-center space-x-1 text-sm p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
                title="Definitions"
              >
                <ListIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Definitions</span>
              </button>
            </>
          )}
          {previousSection && (
            <button
              onClick={() => onNavigateToSection(previousSection)}
              className="flex items-center space-x-1 text-sm p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              title="Previous Section"
            >
              <ChevronLeftIcon className="w-4 h-4" />
              <span className="hidden md:inline">Prev</span>
            </button>
          )}
          {nextSection && (
            <button
              onClick={() => onNavigateToSection(nextSection)}
              className="flex items-center space-x-1 text-sm p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              title="Next Section"
            >
              <span className="hidden md:inline">Next</span>
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>
      <div className="flex-1 overflow-y-auto relative">
        <main className="p-4 sm:p-6 md:p-8">
          <div className="max-w-4xl mx-auto">
            <CourseContentView
              content={content}
              progress={currentProgress}
              onProgressChange={onProgressChange}
              onAskAI={onAskAI}
              sourceContext={sourceContext}
            />
            {selectedSection.type === 'section' && (
              <div className="mt-12 text-center">
                <button
                  onClick={handleGeneratePractice}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg shadow-md hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800"
                >
                  <PlusCircleIcon className="w-5 h-5" />
                  Generate More Practice Problems
                </button>
              </div>
            )}
          </div>
        </main>
         <button
            onClick={onToggleScratchpad}
            className="fab bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            aria-label="Open Floating Scratchpad"
            title="Open Floating Scratchpad"
        >
            <CalculatorIcon className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};

export default CourseSectionView;
