import React from 'react';
import { Course, CourseProgress } from '../types';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { View } from '../App';


interface CourseListViewProps {
  title: string;
  courses: Course[];
  onSelectCourse: (course: Course) => void;
  onBack: () => void;
  onNavigate?: (view: View) => void; // Optional for showing 'Create' button
  allProgress?: Record<string, CourseProgress>;
}

const CourseListView: React.FC<CourseListViewProps> = ({ title, courses, onSelectCourse, onBack, onNavigate, allProgress }) => {
  const isMyCourses = title === "My Courses";

  const calculateProgressPercentage = (course: Course, progress: CourseProgress | undefined): number => {
    if (!progress || !progress.chapters) return 0;
    const total = course.chapters.reduce((acc, chapter) => acc + chapter.sections.length, 0);
    if (total === 0) return 0;

    const completed = Object.values(progress.chapters).reduce((acc, chapterProgress) => {
        return acc + Object.values(chapterProgress).filter(section => section.completed).length;
    }, 0);

    return Math.round((completed / total) * 100);
  };


  return (
    <div className="flex flex-col h-full bg-slate-100 dark:bg-slate-900">
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0 bg-white dark:bg-slate-800">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Menu</span>
        </button>
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">{title}</h1>
        <div className="w-20"></div>
      </header>
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="max-w-5xl mx-auto">
          {courses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map(course => {
                const percentage = isMyCourses && allProgress ? calculateProgressPercentage(course, allProgress[course.id]) : 0;
                return (
                  <button
                    key={course.id}
                    onClick={() => onSelectCourse(course)}
                    className="group p-6 bg-white dark:bg-slate-800 text-left rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 flex flex-col justify-between min-h-[12rem]"
                  >
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">{course.title}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{course.chapters.length} Chapters</p>
                    </div>
                    <div className="mt-4">
                      {isMyCourses && (
                        <div className="mb-4">
                          <div className="flex justify-between items-center text-sm text-slate-500 dark:text-slate-400 mb-1">
                            <span>Progress</span>
                            <span>{percentage}%</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
                            <div
                              className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                      <div className="flex justify-end items-center text-blue-500 dark:text-blue-400">
                        <span className="font-semibold">Open Course</span>
                        <ChevronRightIcon className="w-6 h-6 ml-2 transform transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            isMyCourses && onNavigate && (
              <div className="text-center py-16">
                <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">No Courses Here Yet</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2 mb-6">You haven't generated any courses. Let's create your first one!</p>
                <button
                  onClick={() => onNavigate({ name: 'createCourse' })}
                  className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
                >
                  Create a New Course
                </button>
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
};

export default CourseListView;