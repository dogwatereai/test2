import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Course, CourseProgress, Annotation, StudySheet, SavedFact } from '../types';
import * as studySheetService from '../services/studySheetService';
import * as factService from '../services/factService';
import NotesLibrarySidebar from './NotesLibrarySidebar';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { PlusCircleIcon } from './icons/PlusCircleIcon';
import StudySheetEditor from './StudySheetEditor';
import StudySheetView from './StudySheetView';
import AddNoteModal from './AddNoteModal';
import AnnotationCard from './AnnotationCard';
import SavedFactCard from './SavedFactCard';
import { PencilIcon } from './icons/PencilIcon';
import { TrashIcon } from './icons/TrashIcon';


interface MyNotesViewProps {
  courses: Course[];
  allProgress: Record<string, CourseProgress>;
  onProgressUpdate: (courseId: string, newProgress: CourseProgress) => void;
  onBack: () => void;
}

const MyNotesView: React.FC<MyNotesViewProps> = ({ courses, allProgress, onProgressUpdate, onBack }) => {
  const [activeTab, setActiveTab] = useState('library');
  const [selectedChapterKey, setSelectedChapterKey] = useState<string | null>(null);
  const [studySheets, setStudySheets] = useState<StudySheet[]>([]);
  const [savedFacts, setSavedFacts] = useState<SavedFact[]>([]);
  const [editingAnnotation, setEditingAnnotation] = useState<Annotation | null>(null);
  
  const [activeView, setActiveView] = useState<'list' | 'view' | 'edit'>('list');
  const [activeSheet, setActiveSheet] = useState<StudySheet | null>(null);

  useEffect(() => {
    setStudySheets(studySheetService.getStudySheets());
    setSavedFacts(factService.getSavedFacts());
  }, []);

  const handleSelectChapter = useCallback((key: string) => {
    setSelectedChapterKey(key);
  }, []);

  const handleAnnotationDelete = (courseId: string, chapterTitle: string, sectionTitle: string, annotationId: string) => {
    const courseProgress = allProgress[courseId];
    if (!courseProgress) return;
    const newProgress = JSON.parse(JSON.stringify(courseProgress)); // Deep copy
    const annotations = newProgress.chapters[chapterTitle]?.[sectionTitle]?.annotations || [];
    newProgress.chapters[chapterTitle][sectionTitle].annotations = annotations.filter((a: Annotation) => a.id !== annotationId);
    onProgressUpdate(courseId, newProgress);
  };
  
  const handleAnnotationNoteSave = (note: string) => {
    if (!editingAnnotation) return;
    
    for (const course of courses) {
        const progress = allProgress[course.id];
        if (!progress) continue;
        for (const chapterTitle in progress.chapters) {
            for (const sectionTitle in progress.chapters[chapterTitle]) {
                const section = progress.chapters[chapterTitle][sectionTitle];
                if (section.annotations?.some(a => a.id === editingAnnotation.id)) {
                    const newProgress = JSON.parse(JSON.stringify(progress));
                    const annIndex = newProgress.chapters[chapterTitle][sectionTitle].annotations.findIndex((a:Annotation) => a.id === editingAnnotation.id);
                    newProgress.chapters[chapterTitle][sectionTitle].annotations[annIndex].note = note;
                    onProgressUpdate(course.id, newProgress);
                    setEditingAnnotation(null);
                    return;
                }
            }
        }
    }
  };

  const handleSaveSheetAndExit = (sheetToSave: StudySheet) => {
    studySheetService.saveStudySheet(sheetToSave);
    setActiveSheet(null);
    setActiveView('list');
    setStudySheets(studySheetService.getStudySheets()); // Refresh list
  };
  
  const handleCancelEdit = () => {
      if (activeSheet && !studySheetService.getStudySheets().some(s => s.id === activeSheet.id)) {
          // If it was a new sheet that was cancelled, just go back to the list
          setActiveSheet(null);
          setActiveView('list');
      } else if (activeSheet) {
          // If it was an existing sheet, go back to view mode
          setActiveView('view');
      } else {
          setActiveView('list');
      }
  };

  const handleCreateNewSheet = () => {
    const newSheet: StudySheet = {
      id: `sheet-${Date.now()}`,
      title: 'Untitled Study Sheet',
      content: `# My New Study Sheet\n\nStart typing here...`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setActiveSheet(newSheet);
    setActiveView('edit');
  };
  
  const handleDeleteSheet = (sheetId: string) => {
    if (window.confirm("Are you sure you want to delete this study sheet?")) {
        const updatedSheets = studySheetService.deleteStudySheet(sheetId);
        setStudySheets(updatedSheets);
    }
  };

  const handleFactDelete = (factId: string) => {
    factService.deleteFact(factId);
    setSavedFacts(prev => prev.filter(f => f.id !== factId));
  };

  const { selectedCourse, selectedChapter, chapterAnnotations, chapterFacts } = useMemo(() => {
    if (!selectedChapterKey) return { selectedCourse: null, selectedChapter: null, chapterAnnotations: [], chapterFacts: {} };
    const [courseId, chapterIndexStr] = selectedChapterKey.split('/');
    const chapterIndex = parseInt(chapterIndexStr, 10);
    const course = courses.find(c => c.id === courseId);
    if (!course) return { selectedCourse: null, selectedChapter: null, chapterAnnotations: [], chapterFacts: {} };

    const chapter = course.chapters[chapterIndex];
    const progress = allProgress[course.id];
    if (!chapter) return { selectedCourse: course, selectedChapter: null, chapterAnnotations: [], chapterFacts: {} };

    const annotations = !progress ? [] : chapter.sections.map(section => ({
      sectionTitle: section.title,
      annotations: progress.chapters[chapter.title]?.[section.title]?.annotations || []
    })).filter(s => s.annotations.length > 0);

    const facts = savedFacts
      .filter(fact => fact.source.courseTitle === course.title && fact.source.chapterTitle === chapter.title)
      .reduce((acc, fact) => {
        if (!acc[fact.source.sectionTitle]) {
            acc[fact.source.sectionTitle] = [];
        }
        acc[fact.source.sectionTitle].push(fact);
        return acc;
    }, {} as Record<string, SavedFact[]>);
    
    return { selectedCourse: course, selectedChapter: chapter, chapterAnnotations: annotations, chapterFacts: facts };
  }, [selectedChapterKey, courses, allProgress, savedFacts]);

  const renderLibraryContent = () => (
    <div className="p-4 sm:p-6 md:p-8 overflow-y-auto h-full">
      {!selectedChapterKey ? (
         <div className="flex items-center justify-center h-full text-center">
          <div>
            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">Select a Chapter</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Choose a chapter from the sidebar to view your notes and annotations.</p>
          </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-8">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                Notes for: <span className="text-blue-600 dark:text-blue-400">{selectedChapter?.title}</span>
            </h2>
          
            {/* FIX: The type of `chapterAnnotations` was inferred as `unknown`. Casting to `any[]` allows `.map` to be called. */}
            {(chapterAnnotations as any[]).length > 0 && (chapterAnnotations as any[]).map(({ sectionTitle, annotations }) => (
                <div key={`${sectionTitle}-annotations`}>
                <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-3 pb-2 border-b border-slate-300 dark:border-slate-600">{sectionTitle}</h3>
                <ul className="space-y-4">
                    {annotations.map((ann: Annotation) => (
                        <li key={ann.id}>
                            <AnnotationCard
                                annotation={ann}
                                context={{ sectionTitle }}
                                onDelete={() => handleAnnotationDelete(selectedCourse!.id, selectedChapter!.title, sectionTitle, ann.id)}
                                onEdit={() => setEditingAnnotation(ann)}
                            />
                        </li>
                    ))}
                </ul>
                </div>
            ))}
          
            {Object.entries(chapterFacts).length > 0 && (
                 <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-700">
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">Saved Facts</h3>
                    {Object.entries(chapterFacts).map(([sectionTitle, facts]) => (
                        <div key={`${sectionTitle}-facts`}>
                            <h4 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-3 pb-2 border-b border-slate-300 dark:border-slate-600">{sectionTitle}</h4>
                            <div className="space-y-4">
                                {facts.map(fact => (
                                    <SavedFactCard key={fact.id} fact={fact} onDelete={() => handleFactDelete(fact.id)} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {chapterAnnotations.length === 0 && Object.keys(chapterFacts).length === 0 && (
                <p className="text-slate-500 dark:text-slate-400">No notes, highlights, or saved facts found for this chapter.</p>
            )}
        </div>
      )}
    </div>
  );
  
  const renderStudySheetsContent = () => {
    if (activeView === 'view' && activeSheet) {
      return <StudySheetView sheet={activeSheet} onEdit={() => setActiveView('edit')} onBack={() => { setActiveSheet(null); setActiveView('list'); }} />;
    }
    if (activeView === 'edit' && activeSheet) {
        return <StudySheetEditor sheet={activeSheet} onSave={handleSaveSheetAndExit} onCancel={handleCancelEdit} courses={courses} allProgress={allProgress} />;
    }
    
    return (
      <div className="p-4 sm:p-6 md:p-8 overflow-y-auto h-full">
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">My Study Sheets</h2>
                <button onClick={handleCreateNewSheet} className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors">
                    <PlusCircleIcon className="w-5 h-5" /> New Sheet
                </button>
            </div>
            {studySheets.length > 0 ? (
                <ul className="space-y-4">
                    {studySheets.map(sheet => (
                        <li key={sheet.id} className="p-4 bg-white dark:bg-slate-800/50 rounded-lg shadow-sm flex justify-between items-center group">
                           <button onClick={() => { setActiveSheet(sheet); setActiveView('view'); }} className="text-left flex-1">
                                <h3 className="font-semibold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">{sheet.title}</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Last updated: {new Date(sheet.updatedAt).toLocaleDateString()}</p>
                           </button>
                           <div className="flex items-center gap-2">
                                <button onClick={() => { setActiveSheet(sheet); setActiveView('edit'); }} className="p-2 text-slate-600 hover:text-blue-500 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700" title="Edit"><PencilIcon className="w-5 h-5" /></button>
                                <button onClick={() => handleDeleteSheet(sheet.id)} className="p-2 text-slate-600 hover:text-red-500 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700" title="Delete"><TrashIcon className="w-5 h-5" /></button>
                           </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center py-16">
                    <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300">No Study Sheets Yet</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">Click "New Sheet" to create your first one!</p>
                </div>
            )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 dark:bg-slate-900">
      {editingAnnotation && (
        <AddNoteModal
          bookmarkedText={editingAnnotation.text || ''}
          initialNote={editingAnnotation.note || ''}
          onSave={handleAnnotationNoteSave}
          onClose={() => setEditingAnnotation(null)}
        />
      )}
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0 bg-white dark:bg-slate-800">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Menu</span>
        </button>
        <div className="text-center">
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">My Study Notes</h1>
        </div>
        <div className="w-20"></div>
      </header>
      
      {activeView === 'list' ? (
        <div className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <nav className="-mb-px flex space-x-6">
                <button onClick={() => setActiveTab('library')} className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'library' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}>Notes Library</button>
                <button onClick={() => setActiveTab('sheets')} className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'sheets' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}>Study Sheets</button>
                </nav>
            </div>
        </div>
      ) : null}
      
      
      {activeTab === 'library' && activeView === 'list' ? (
        <div className="flex-1 flex overflow-hidden">
            <aside className="w-80 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-y-auto">
                <NotesLibrarySidebar courses={courses} allProgress={allProgress} onSelectChapter={handleSelectChapter} selectedChapterKey={selectedChapterKey} />
            </aside>
            <main className="flex-1 bg-slate-50 dark:bg-slate-900">{renderLibraryContent()}</main>
        </div>
      ) : (
        <main className="flex-1 bg-slate-50 dark:bg-slate-900 overflow-y-auto">{renderStudySheetsContent()}</main>
      )}
    </div>
  );
};

export default MyNotesView;
