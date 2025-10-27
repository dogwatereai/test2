
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Course, CourseProgress, Annotation } from './types';
import ChatView from './components/ChatView';
import CourseView from './components/CourseView';
import MenuView from './components/MenuView';
import SettingsView from './components/SettingsView';
import CreateCourseView from './components/CreateCourseView';
import CourseListView from './components/CourseListView';
import PracticeView from './components/PracticeView';
import FloatingScratchpad from './components/FloatingScratchpad';
import FlashcardView from './components/FlashcardView';
import ChapterTestView from './components/ChapterTestView';
import MyNotesView from './components/MyNotesView';
import * as courseService from './services/courseService';
import { getPremadeCourses } from './services/premadeCourseService';
import { useTheme } from './hooks/useTheme';

export type View =
  | { name: 'menu' }
  | { name: 'chat'; initialMessage?: string }
  | { name: 'course'; course: Course }
  | { name: 'settings' }
  | { name: 'createCourse' }
  | { name: 'myCourses' }
  | { name: 'premadeCourses' }
  | { name: 'practice'; course: Course; context: { type: 'section'; chapterIndex: number; sectionIndex: number; sectionTitle: string; } | { type: 'course' } }
  | { name: 'flashcards'; course: Course; chapterIndex: number }
  | { name: 'chapterTest'; course: Course; chapterIndex: number }
  | { name: 'myNotes' };

const App: React.FC = () => {
  const [viewStack, setViewStack] = useState<View[]>([{ name: 'menu' }]);
  const [savedCourses, setSavedCourses] = useState<Course[]>([]);
  const [allProgress, setAllProgress] = useState<Record<string, CourseProgress>>({});
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  const loadCoursesAndProgress = useCallback(() => {
    const courses = courseService.getCourses();
    setSavedCourses(courses);
    const allProgressData = courseService.getAllProgress();
    setAllProgress(allProgressData);
  }, []);

  useEffect(() => {
    loadCoursesAndProgress();
  }, [loadCoursesAndProgress]);

  const allAvailableCourses = useMemo(() => {
    const premade = getPremadeCourses();
    const savedCourseIds = new Set(savedCourses.map(c => c.id));
    // Filter out any premade courses that have been saved/overwritten
    const uniquePremade = premade.filter(c => !savedCourseIds.has(c.id));
    return [...savedCourses, ...uniquePremade];
  }, [savedCourses]);

  const currentView = viewStack[viewStack.length - 1];

  const navigateTo = useCallback((view: View) => {
    setViewStack(prev => [...prev, view]);
  }, []);

  const goBack = useCallback(() => {
    if (viewStack.length > 1) {
      // FIX: No need to reload progress manually on back anymore, state is centralized
      setViewStack(prev => prev.slice(0, -1));
    }
  }, [viewStack]);
  
  const handleProgressUpdate = useCallback((courseId: string, newProgress: CourseProgress) => {
    courseService.saveCourseProgress(courseId, newProgress);
    // Optimistically update state to avoid full reload lag and keep UI snappy
    setAllProgress(prev => ({ ...prev, [courseId]: newProgress }));
  }, []);

  const handleCourseUpdate = (updatedCourse: Course) => {
    courseService.saveCourse(updatedCourse);
    loadCoursesAndProgress(); // Refresh saved courses list
    // Update the course object in the current view stack to reflect changes immediately
    setViewStack(prev => {
        const newStack = [...prev];
        const currentViewIndex = newStack.length - 1;
        if (newStack[currentViewIndex].name === 'course') {
            (newStack[currentViewIndex] as any).course = updatedCourse;
        }
        return newStack;
    });
  };


  const handleCourseCreated = (course: Course) => {
    const updatedCourses = courseService.saveCourse(course);
    setSavedCourses(updatedCourses);
    // FIX: Initialize course progress with the required 'chapters' property.
    setAllProgress(prev => ({ ...prev, [course.id]: { chapters: {} } }));
    // Replace the 'create' or 'chat' view with the new course view
    setViewStack(prev => [...prev.slice(0, -1), { name: 'course', course }]);
  };
  
  const handleAskAI = (selectedText: string) => {
    if (!selectedText) return;
    const prompt = `Can you please explain this concept in simple terms?\n\n"${selectedText}"`;
    navigateTo({ name: 'chat', initialMessage: prompt });
  };

  const handleToggleScratchpad = () => setIsScratchpadOpen(prev => !prev);


  const renderView = (view: View, index: number) => {
    const isVisible = index === viewStack.length - 1;
    const animationClass = isVisible ? 'view-enter-active' : 'view-exit';

    const viewProps = {
      key: `${view.name}-${index}`,
      className: `view ${animationClass}`,
      style: { zIndex: index }
    };

    switch (view.name) {
      case 'menu':
        return <div {...viewProps}><MenuView onNavigate={navigateTo} /></div>;
      case 'chat':
        return <div {...viewProps}><ChatView onCourseCreated={handleCourseCreated} onBack={goBack} initialMessage={view.initialMessage} /></div>;
      case 'course':
        return <div {...viewProps}><CourseView course={view.course} allProgress={allProgress} onProgressUpdate={handleProgressUpdate} onCourseUpdate={handleCourseUpdate} onBack={goBack} onNavigate={navigateTo} onAskAI={handleAskAI} onToggleScratchpad={handleToggleScratchpad} /></div>;
      case 'settings':
        return <div {...viewProps}><SettingsView onBack={goBack} theme={theme} setTheme={setTheme} /></div>;
      case 'createCourse':
        return <div {...viewProps}><CreateCourseView onBack={goBack} onCourseCreated={handleCourseCreated} /></div>;
      case 'myCourses':
        return <div {...viewProps}><CourseListView title="My Courses" courses={savedCourses} allProgress={allProgress} onSelectCourse={(course) => navigateTo({ name: 'course', course })} onBack={goBack} onNavigate={navigateTo} /></div>;
      case 'premadeCourses':
        return <div {...viewProps}><CourseListView title="Premade Courses" courses={getPremadeCourses()} onSelectCourse={(course) => navigateTo({ name: 'course', course })} onBack={goBack} /></div>;
      case 'practice':
        return <div {...viewProps}><PracticeView course={view.course} context={view.context} onBack={goBack} /></div>;
      case 'flashcards':
        return <div {...viewProps}><FlashcardView course={view.course} chapterIndex={view.chapterIndex} onBack={goBack} /></div>;
      case 'chapterTest':
        return <div {...viewProps}><ChapterTestView course={view.course} chapterIndex={view.chapterIndex} onBack={goBack} /></div>;
      case 'myNotes':
        return <div {...viewProps}><MyNotesView courses={allAvailableCourses} allProgress={allProgress} onProgressUpdate={handleProgressUpdate} onBack={goBack} /></div>;
    }
  }

  return (
    <div className="w-screen h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 overflow-hidden">
      <div className="view-container">
        {viewStack.map(renderView)}
      </div>
      {isScratchpadOpen && <FloatingScratchpad onClose={() => setIsScratchpadOpen(false)} />}
    </div>
  );
};

export default App;