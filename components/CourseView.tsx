
import React, { useState, useCallback, useMemo } from 'react';
import { Course, CourseProgress } from '../types';
import CourseOutlineView from './CourseOutlineView';
import CourseSectionView from './CourseSectionView';
import DefinitionsView from './DefinitionsView';
import { View } from '../App';

interface CourseViewProps {
  course: Course;
  allProgress: Record<string, CourseProgress>;
  onProgressUpdate: (courseId: string, newProgress: CourseProgress) => void;
  onCourseUpdate: (updatedCourse: Course) => void;
  onBack: () => void;
  onNavigate: (view: View) => void;
  onAskAI: (selectedText: string) => void;
  onToggleScratchpad: () => void;
}

export type SelectedSection = {
  type: 'section';
  chapterIndex: number;
  sectionIndex: number;
} | {
  type: 'test';
}

const CourseView: React.FC<CourseViewProps> = ({ course, allProgress, onProgressUpdate, onCourseUpdate, onBack, onNavigate, onAskAI, onToggleScratchpad }) => {
  const [subView, setSubView] = useState<'outline' | 'sectionContent' | 'definitions'>('outline');
  const [selectedSection, setSelectedSection] = useState<SelectedSection | null>(null);

  const progress = useMemo(() => allProgress[course.id] || { chapters: {} }, [allProgress, course.id]);

  const setProgress = useCallback((updater: (prev: CourseProgress) => CourseProgress) => {
    const currentProgress = allProgress[course.id] || { chapters: {} };
    const newProgress = updater(currentProgress);
    onProgressUpdate(course.id, newProgress);
  }, [allProgress, course.id, onProgressUpdate]);


  const { totalSections, completedSections, progressPercentage } = useMemo(() => {
    const total = course.chapters.reduce((acc: number, chapter) => acc + chapter.sections.length, 0);
    if (total === 0) {
      return { totalSections: 0, completedSections: 0, progressPercentage: 0 };
    }
    
    let completed = 0;
    if (progress.chapters) {
      for (const chapterProgress of Object.values(progress.chapters)) {
        completed += Object.values(chapterProgress).filter(section => section.completed).length;
      }
    }

    const percentage = Math.round((completed / total) * 100);
    return { totalSections: total, completedSections: completed, progressPercentage: percentage };
  }, [course, progress]);

  const handleSelectSection = useCallback((section: SelectedSection) => {
    setSelectedSection(section);
    setSubView('sectionContent');
  }, []);

  const handleNavigateToSection = useCallback((section: SelectedSection) => {
    setSelectedSection(section);
  }, []);

  const handleBackToOutline = useCallback(() => {
    setSelectedSection(null);
    setSubView('outline');
  }, []);

  const handleShowDefinitions = useCallback(() => {
    setSubView('definitions');
  }, []);

  if (subView === 'definitions') {
    return <DefinitionsView course={course} onBack={handleBackToOutline} />;
  }

  if (subView === 'sectionContent' && selectedSection) {
    return (
      <CourseSectionView
        course={course}
        selectedSection={selectedSection}
        progress={progress}
        setProgress={setProgress}
        onBack={handleBackToOutline}
        onNavigateToSection={handleNavigateToSection}
        onNavigate={onNavigate}
        onShowDefinitions={handleShowDefinitions}
        onAskAI={onAskAI}
        onToggleScratchpad={onToggleScratchpad}
        onCourseUpdate={onCourseUpdate}
      />
    );
  }

  return (
    <CourseOutlineView
      course={course}
      progress={progress}
      setProgress={setProgress}
      onSelectSection={handleSelectSection}
      onBack={onBack}
      onShowDefinitions={handleShowDefinitions}
      progressPercentage={progressPercentage}
      completedSections={completedSections}
      totalSections={totalSections}
      onNavigate={onNavigate}
      onCourseUpdate={onCourseUpdate}
    />
  );
};

export default CourseView;