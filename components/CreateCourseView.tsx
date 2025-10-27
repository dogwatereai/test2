
import React, { useState } from 'react';
import { Course } from '../types';
import { generateCourse } from '../services/geminiService';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import LoadingSpinner from './LoadingSpinner';

interface CreateCourseViewProps {
  onBack: () => void;
  onCourseCreated: (course: Course) => void;
}

const CreateCourseView: React.FC<CreateCourseViewProps> = ({ onBack, onCourseCreated }) => {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState<'undergraduate' | 'advanced'>('undergraduate');
  const [emphasis, setEmphasis] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please enter a course topic.');
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      const courseData = await generateCourse(topic, level, emphasis);
      onCourseCreated(courseData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred while creating the course.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 dark:bg-slate-900">
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0 bg-white dark:bg-slate-800">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Back</span>
        </button>
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Create New Course</h1>
        <div className="w-20"></div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <LoadingSpinner />
            <p className="mt-4 text-slate-600 dark:text-slate-300">Generating your custom course... This may take a minute.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
            <div>
              <label htmlFor="topic" className="block text-sm font-medium text-slate-700 dark:text-slate-200">Course Topic</label>
              <input
                type="text"
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Linear Algebra, Number Theory"
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Level</label>
              <fieldset className="mt-2">
                <div className="flex space-x-4">
                  <div className="flex items-center">
                    <input id="undergraduate" name="level" type="radio" value="undergraduate" checked={level === 'undergraduate'} onChange={() => setLevel('undergraduate')} className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                    <label htmlFor="undergraduate" className="ml-2 block text-sm text-slate-900 dark:text-slate-300">Undergraduate</label>
                  </div>
                  <div className="flex items-center">
                    <input id="advanced" name="level" type="radio" value="advanced" checked={level === 'advanced'} onChange={() => setLevel('advanced')} className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                    <label htmlFor="advanced" className="ml-2 block text-sm text-slate-900 dark:text-slate-300">Advanced</label>
                  </div>
                </div>
              </fieldset>
            </div>

            <div>
              <label htmlFor="emphasis" className="block text-sm font-medium text-slate-700 dark:text-slate-200">Emphasis (Optional)</label>
              <textarea
                id="emphasis"
                value={emphasis}
                onChange={(e) => setEmphasis(e.target.value)}
                rows={3}
                placeholder="e.g., focus on applications in computer science, geometric interpretations"
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {error && <p className="text-sm text-red-600 dark:text-red-400 p-3 bg-red-100 dark:bg-red-900/50 rounded-md">{error}</p>}

            <div>
              <button
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Generate Course
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};

export default CreateCourseView;
