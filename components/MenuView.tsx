
import React from 'react';
import { View } from '../App';
import { BookIcon } from './icons/BookIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { GearIcon } from './icons/GearIcon';
import { CommentIcon } from './icons/CommentIcon';

interface MenuViewProps {
  onNavigate: (view: View) => void;
}

const MenuCard: React.FC<{ title: string; description: string; onClick: () => void; isPrimary?: boolean }> = ({ title, description, onClick, isPrimary }) => (
  <button
    onClick={onClick}
    className={`group p-6 text-left rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 flex flex-col justify-between h-48
        ${isPrimary
        ? 'bg-blue-500 text-white dark:bg-blue-600 col-span-1 md:col-span-2'
        : 'bg-white dark:bg-slate-800'
      }`}
  >
    <div>
      <h2 className={`text-xl font-bold mb-2 ${isPrimary ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>{title}</h2>
      <p className={`text-sm ${isPrimary ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>{description}</p>
    </div>
    <div className={`flex justify-end items-center ${isPrimary ? 'text-white' : 'text-blue-500 dark:text-blue-400'}`}>
      <span className="font-semibold">Open</span>
      <ChevronRightIcon className="w-6 h-6 ml-2 transform transition-transform group-hover:translate-x-1" />
    </div>
  </button>
);

const MenuView: React.FC<MenuViewProps> = ({ onNavigate }) => {
  return (
    <div className="h-full w-full flex flex-col bg-slate-100 dark:bg-slate-900">
      <header className="p-4 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <BookIcon className="w-8 h-8 text-blue-500" />
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Math Mentor</h1>
        </div>
        <button onClick={() => onNavigate({ name: 'settings' })} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
          <GearIcon className="w-6 h-6 text-slate-600 dark:text-slate-300" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-800 dark:text-slate-100">Welcome!</h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mt-2">
            Your personal AI-powered math tutor. Create courses, get homework help, and track your learning journey.
          </p>
        </div>

        <div className="w-full max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <MenuCard
              title="New AI Chat"
              description="Ask a question or get step-by-step homework help from the AI tutor."
              onClick={() => onNavigate({ name: 'chat' })}
              isPrimary={true}
            />
            <MenuCard
              title="My Courses"
              description="View and continue the courses you have generated."
              onClick={() => onNavigate({ name: 'myCourses' })}
            />
             <MenuCard
              title="My Study Notes"
              description="Review all your notes and highlights, and create summary sheets."
              onClick={() => onNavigate({ name: 'myNotes' })}
            />
            <MenuCard
              title="Premade Courses"
              description="Browse a library of expert-made courses on key topics."
              onClick={() => onNavigate({ name: 'premadeCourses' })}
            />
            <MenuCard
              title="Create a Course"
              description="Generate a new, custom course on any math topic from scratch."
              onClick={() => onNavigate({ name: 'createCourse' })}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default MenuView;
