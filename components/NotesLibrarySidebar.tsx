import React, { useState } from 'react';
import { Course, CourseProgress, Annotation, SectionProgress } from '../types';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { InsertIcon } from './icons/InsertIcon';

interface NotesLibrarySidebarProps {
  courses: Course[];
  allProgress: Record<string, CourseProgress>;
  selectedChapterKey?: string | null;
  onSelectChapter?: (key: string) => void;
  isInsertMode?: boolean;
  onInsertAnnotation?: (text: string) => void;
}

interface AnnotationWithContext {
    annotation: Annotation;
    context: {
        courseId: string;
        courseTitle: string;
        chapterTitle: string;
        sectionTitle: string;
    }
}

const CompactAnnotation: React.FC<{ annotation: Annotation; }> = ({ annotation }) => {
    const textToShow = annotation.type === 'section'
        ? annotation.text
        : annotation.note || annotation.text;
    
    if (!textToShow) return null;

    const colorMap = {
        yellow: 'bg-yellow-100 dark:bg-yellow-900/30',
        green: 'bg-green-100 dark:bg-green-900/30',
        blue: 'bg-blue-100 dark:bg-blue-900/30',
        pink: 'bg-pink-100 dark:bg-pink-900/30',
    };

    const getBackgroundColor = () => {
        switch (annotation.type) {
            case 'highlight':
                return colorMap[annotation.color || 'yellow']; // fallback for safety
            case 'bookmark':
                return 'bg-amber-100 dark:bg-amber-900/30';
            case 'section':
                return 'bg-blue-100 dark:bg-blue-900/30';
            default:
                return 'bg-slate-100 dark:bg-slate-700';
        }
    };


    return (
        <div className={`p-2 rounded ${getBackgroundColor()}`}>
            <p 
                className="text-xs text-slate-700 dark:text-slate-300"
                style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                }}
            >
                {annotation.type === 'highlight' ? `"${textToShow}"` : textToShow}
            </p>
        </div>
    );
};


const NotesLibrarySidebar: React.FC<NotesLibrarySidebarProps> = ({
  courses,
  allProgress,
  selectedChapterKey,
  onSelectChapter,
  isInsertMode = false,
  onInsertAnnotation
}) => {
  const [expandedCourses, setExpandedCourses] = useState<Record<string, boolean>>({});

  const toggleCourse = (courseId: string) => {
    setExpandedCourses(prev => ({ ...prev, [courseId]: !prev[courseId] }));
  };
  
  const handleInsert = (data: AnnotationWithContext) => {
    if (!onInsertAnnotation) return;
    const textToInsert = `\n&&%${JSON.stringify(data)}%&&\n`;
    onInsertAnnotation(textToInsert);
  };

  return (
    <div className="p-2">
      <h3 className="px-2 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">My Courses</h3>
      <ul className="mt-2 space-y-1">
        {courses.map(course => (
          <li key={course.id}>
            <button
              onClick={() => toggleCourse(course.id)}
              className="w-full flex items-center justify-between px-2 py-1.5 text-sm font-medium text-left text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md"
            >
              <span className="truncate">{course.title}</span>
              <ChevronRightIcon className={`w-4 h-4 transition-transform ${expandedCourses[course.id] ? 'rotate-90' : ''}`} />
            </button>
            {expandedCourses[course.id] && (
              <ul className="pl-4 mt-1 space-y-1">
                {course.chapters.map((chapter, chapterIdx) => {
                  const chapterKey = `${course.id}/${chapterIdx}`;
                  const progress = allProgress[course.id]?.chapters?.[chapter.title];

                  const chapterAnnotations: AnnotationWithContext[] = !progress ? [] : Object.entries(progress).flatMap(([sectionTitle, sectionProgress]: [string, SectionProgress]) =>
                      (sectionProgress.annotations || []).map(ann => ({
                          annotation: ann,
                          context: {
                              courseId: course.id,
                              courseTitle: course.title,
                              chapterTitle: chapter.title,
                              sectionTitle,
                          }
                      }))
                  );
                  
                  return (
                    <li key={chapter.title}>
                      <button
                        onClick={() => onSelectChapter?.(chapterKey)}
                        className={`w-full text-left px-2 py-1.5 text-sm rounded-md truncate ${selectedChapterKey === chapterKey ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300' : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'}`}
                      >
                        {chapter.title}
                      </button>
                      {isInsertMode && chapterAnnotations.length > 0 && (
                        <ul className="pl-2 mt-1 space-y-2 border-l border-slate-200 dark:border-slate-700 ml-2">
                          {chapterAnnotations.map(data => (
                            <li key={data.annotation.id} className="group flex items-center justify-between py-1 pr-1">
                              <div className="flex-1 min-w-0">
                                <CompactAnnotation annotation={data.annotation} />
                              </div>
                               <button onClick={() => handleInsert(data)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 ml-1 shrink-0" title="Insert Note">
                                 <InsertIcon className="w-4 h-4 text-slate-500 dark:text-slate-400"/>
                               </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NotesLibrarySidebar;