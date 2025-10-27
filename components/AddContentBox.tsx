
import React, { useState } from 'react';
import { Course } from '../types';
import * as geminiService from '../services/geminiService';
import LoadingSpinner from './LoadingSpinner';

interface AddContentBoxProps {
  course: Course;
  onCourseUpdate: (updatedCourse: Course) => void;
}

const AddContentBox: React.FC<AddContentBoxProps> = ({ course, onCourseUpdate }) => {
  const [mode, setMode] = useState<'chapter' | 'section'>('chapter');
  const [prompt, setPrompt] = useState('');
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please provide a description.');
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      // Step 1: Check for duplicates before generating
      const existingTitles = mode === 'chapter'
        ? course.chapters.map(c => c.title)
        : course.chapters[selectedChapterIndex].sections.map(s => s.title);

      const duplicateCheck = await geminiService.checkForDuplicateContentRequest(prompt, existingTitles, mode);

      if (duplicateCheck.isDuplicate) {
        setError(duplicateCheck.reason || "This content may already exist in the course.");
        setIsLoading(false);
        return; // Stop execution
      }

      // Step 2: Generate content if not a duplicate
      const updatedCourse = JSON.parse(JSON.stringify(course)); // Deep copy

      if (mode === 'chapter') {
        const newChapters = await geminiService.generateNewChaptersFromPrompt(course.title, existingTitles, prompt);
        updatedCourse.chapters.push(...newChapters);
      } else {
        const chapter = course.chapters[selectedChapterIndex];
        const newSections = await geminiService.generateNewSectionsFromPrompt(course.title, chapter.title, existingTitles, prompt);
        updatedCourse.chapters[selectedChapterIndex].sections.push(...newSections);
      }
      
      onCourseUpdate(updatedCourse);
      setPrompt(''); // Clear input on success
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white dark:bg-slate-800 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">Add to Course</h3>

      <div className="space-y-4">
        <fieldset className="flex items-center gap-4">
          <legend className="sr-only">Select content type</legend>
          <div>
            <input type="radio" id="add-chapter" name="add-mode" value="chapter" checked={mode === 'chapter'} onChange={() => setMode('chapter')} className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
            <label htmlFor="add-chapter" className="ml-2 text-sm font-medium text-slate-700 dark:text-slate-200">New Chapter(s)</label>
          </div>
          <div>
            <input type="radio" id="add-section" name="add-mode" value="section" checked={mode === 'section'} onChange={() => setMode('section')} className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
            <label htmlFor="add-section" className="ml-2 text-sm font-medium text-slate-700 dark:text-slate-200">New Section(s)</label>
          </div>
        </fieldset>

        {mode === 'section' && (
          <div>
            <label htmlFor="chapter-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">In Chapter:</label>
            <select
              id="chapter-select"
              value={selectedChapterIndex}
              onChange={(e) => setSelectedChapterIndex(Number(e.target.value))}
              className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500"
            >
              {course.chapters.map((chapter, index) => (
                <option key={index} value={index}>{chapter.title}</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="content-prompt" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Describe what you want to add:
          </label>
          <textarea
            id="content-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder={`e.g., "Add 3 chapters on applications in physics" or "Go into more depth on integration by parts."`}
            className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 resize-y"
          />
        </div>

        {error && <p className="text-sm text-red-500 dark:text-red-400 p-3 bg-red-100 dark:bg-red-900/50 rounded-md">{error}</p>}

        <div>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400"
          >
            {isLoading ? <LoadingSpinner message={`Generating ${mode}...`} /> : `Generate and Add Content`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddContentBox;