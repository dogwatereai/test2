import React, { useState, useEffect, useMemo } from 'react';
import { SavedFact } from '../types';
import * as factService from '../services/factService';
import { InsertIcon } from './icons/InsertIcon';
import { TrashIcon } from './icons/TrashIcon';

interface SavedFactsSidebarProps {
  onInsertFact: (fact: SavedFact) => void;
}

const SavedFactsSidebar: React.FC<SavedFactsSidebarProps> = ({ onInsertFact }) => {
  const [allFacts, setAllFacts] = useState<SavedFact[]>([]);
  const [filteredFacts, setFilteredFacts] = useState<SavedFact[]>([]);
  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [chapterFilter, setChapterFilter] = useState<string>('all');

  useEffect(() => {
    setAllFacts(factService.getSavedFacts());
  }, []);

  useEffect(() => {
    let facts = allFacts;
    if (courseFilter !== 'all') {
        facts = facts.filter(f => f.source.courseTitle === courseFilter);
    }
    if (chapterFilter !== 'all') {
        facts = facts.filter(f => f.source.chapterTitle === chapterFilter);
    }
    setFilteredFacts(facts);
  }, [allFacts, courseFilter, chapterFilter]);

  const uniqueCourses = useMemo(() => [...new Set(allFacts.map(f => f.source.courseTitle))], [allFacts]);
  const uniqueChapters = useMemo(() => {
    if (courseFilter === 'all') return [];
    return [...new Set(allFacts.filter(f => f.source.courseTitle === courseFilter).map(f => f.source.chapterTitle))];
  }, [allFacts, courseFilter]);


  const handleInsert = (fact: SavedFact) => {
    onInsertFact(fact);
  };
  
  const handleDelete = (factId: string) => {
    if (window.confirm("Are you sure you want to permanently delete this saved fact?")) {
        factService.deleteFact(factId);
        setAllFacts(prev => prev.filter(f => f.id !== factId));
    }
  };
  
  if (allFacts.length === 0) {
    return (
        <div className="p-4 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">You haven't saved any facts yet. Go to a course section and click the save icon on any theorem or definition box.</p>
        </div>
    );
  }

  return (
    <div>
      <div className="p-2 space-y-2 border-b border-slate-200 dark:border-slate-700">
         <select
            value={courseFilter}
            onChange={e => { setCourseFilter(e.target.value); setChapterFilter('all'); }}
            className="w-full text-sm px-2 py-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
            <option value="all">All Courses</option>
            {uniqueCourses.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        {courseFilter !== 'all' && uniqueChapters.length > 0 && (
            <select
                value={chapterFilter}
                onChange={e => setChapterFilter(e.target.value)}
                className="w-full text-sm px-2 py-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
                <option value="all">All Chapters</option>
                {uniqueChapters.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
        )}
      </div>
      <div className="p-2">
        <h3 className="px-2 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">My Saved Facts</h3>
        <ul className="mt-2 space-y-2">
          {filteredFacts.map(fact => (
            <li key={fact.id} className="group flex items-start justify-between p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700">
              <div className="flex-1 min-w-0 text-sm">
                 <div
                    className="fact-content-truncated [&_h4]:!text-sm [&_h4]:!font-semibold [&_p]:!text-xs theorem-box !p-2 !my-0"
                    dangerouslySetInnerHTML={{ __html: fact.content }}
                 />
                 <p className="text-xs text-slate-400 mt-1 truncate">
                     {fact.source.courseTitle} &gt; {fact.source.sectionTitle}
                 </p>
              </div>
              <div className="flex flex-col shrink-0 ml-1">
                <button onClick={() => handleInsert(fact)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600" title="Insert Fact">
                    <InsertIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                </button>
                <button onClick={() => handleDelete(fact.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600" title="Delete Fact">
                    <TrashIcon className="w-4 h-4 text-red-500" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SavedFactsSidebar;