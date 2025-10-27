
import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeBreaks from 'rehype-breaks';
import { Course, CourseDefinitions, MathematicalDefinitionProperty } from '../types';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import LoadingSpinner from './LoadingSpinner';
import * as definitionsService from '../services/definitionsService';
import { explainProperty } from '../services/geminiService';

interface DefinitionsViewProps {
  course: Course;
  onBack: () => void;
}

const DefinitionEntry: React.FC<{ term: string, definition: string, derivation?: string, properties?: MathematicalDefinitionProperty[] }> = ({ term, definition, derivation, properties }) => {
    const contentRef = useRef<HTMLLIElement>(null);
    const [explanations, setExplanations] = useState<Record<number, string>>({});
    const [loadingExplanation, setLoadingExplanation] = useState<number | null>(null);

    useEffect(() => {
        if (contentRef.current && (window as any).MathJax) {
            (window as any).MathJax.typesetPromise([contentRef.current]).catch((err: any) => console.error(err));
        }
    }, [definition, derivation, properties, explanations]);

    const handleExplain = async (prop: MathematicalDefinitionProperty, index: number) => {
      if (explanations[index]) { // Toggle off if already shown
        setExplanations(prev => {
          const newExplanations = { ...prev };
          delete newExplanations[index];
          return newExplanations;
        });
        return;
      }
      setLoadingExplanation(index);
      try {
        const explanationText = await explainProperty(term, prop.text);
        setExplanations(prev => ({ ...prev, [index]: explanationText }));
      } catch (error) {
        setExplanations(prev => ({ ...prev, [index]: "Sorry, couldn't fetch an explanation." }));
      } finally {
        setLoadingExplanation(null);
      }
    };

    return (
        <li ref={contentRef} className="bg-white dark:bg-slate-800 p-4 rounded-md shadow-sm space-y-2">
            <p className="font-bold text-blue-600 dark:text-blue-400">
                <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{term}</ReactMarkdown>
            </p>
            <div className="text-slate-600 dark:text-slate-300 prose prose-sm max-w-none">
                <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{definition}</ReactMarkdown>
            </div>
            {properties && properties.length > 0 && (
              <div className="pt-2">
                <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-300 mb-2">Properties/Conditions:</h4>
                <ul className="space-y-3">
                  {properties.map((prop, index) => (
                    <li key={index} className="p-2 bg-slate-50 dark:bg-slate-700/50 rounded-md">
                      <div className="flex justify-between items-start gap-2">
                        <div className="prose prose-sm max-w-none text-slate-600 dark:text-slate-300">
                           <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{prop.text}</ReactMarkdown>
                        </div>
                        <button
                          onClick={() => handleExplain(prop, index)}
                          disabled={loadingExplanation === index}
                          className="text-xs font-semibold text-blue-500 hover:underline disabled:opacity-50 whitespace-nowrap px-2 py-1 rounded hover:bg-blue-100 dark:hover:bg-blue-900/50"
                        >
                          {loadingExplanation === index ? '...' : explanations[index] ? 'Hide' : 'Explain'}
                        </button>
                      </div>
                      {explanations[index] && (
                        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-600 text-xs text-slate-500 dark:text-slate-400 prose prose-xs max-w-none">
                           <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{explanations[index]}</ReactMarkdown>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {derivation && (
                 <details className="!mt-3 text-sm">
                    <summary className="cursor-pointer font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200">
                        Show Derivation
                    </summary>
                    <div className="mt-2 p-3 bg-slate-50 dark:bg-slate-700/50 rounded prose prose-sm max-w-none">
                       <div className="overflow-x-auto">
                         <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{derivation}</ReactMarkdown>
                       </div>
                    </div>
                </details>
            )}
        </li>
    );
};

const DefinitionsView: React.FC<DefinitionsViewProps> = ({ course, onBack }) => {
  const [definitions, setDefinitions] = useState<CourseDefinitions | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDefinitions = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const defs = await definitionsService.fetchAllCourseDefinitions(course);
        setDefinitions(defs);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An unknown error occurred.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchDefinitions();
  }, [course]);

  const hasContent = definitions && Object.values(definitions).some(chapter =>
    Object.values(chapter).some(sectionDefs => sectionDefs.length > 0)
  );


  return (
    <div className="flex flex-col h-full bg-slate-100 dark:bg-slate-900">
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0 bg-white dark:bg-slate-800">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Course Outline</span>
        </button>
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Course Definitions</h1>
        <div className="w-32"></div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="max-w-4xl mx-auto">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-center py-16">
              <LoadingSpinner message="Loading course glossary..." />
            </div>
          )}

          {error && (
            <div className="text-center py-16 text-red-500">
              <h2 className="text-xl font-semibold">Error</h2>
              <p>Could not load definitions: {error}</p>
            </div>
          )}

          {!isLoading && !error && !hasContent && (
            <div className="text-center py-16">
              <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">No Definitions Found</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-2">The AI could not identify any key terms in this course.</p>
            </div>
          )}

          {!isLoading && !error && hasContent && definitions && (
            <div className="space-y-8">
              {Object.entries(definitions).map(([chapterTitle, sections]) => (
                Object.keys(sections).length > 0 && (
                  <div key={chapterTitle}>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4 pb-2 border-b border-slate-300 dark:border-slate-600">
                      {chapterTitle}
                    </h2>
                    <div className="space-y-6">
                      {Object.entries(sections).map(([sectionTitle, sectionDefs]) => (
                        sectionDefs.length > 0 && (
                          <div key={sectionTitle}>
                            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">{sectionTitle}</h3>
                            <ul className="space-y-3 pl-4 border-l-2 border-slate-200 dark:border-slate-700">
                               {sectionDefs.map((def) => (
                                 <DefinitionEntry key={def.term} {...def} />
                               ))}
                            </ul>
                          </div>
                        )
                      ))}
                    </div>
                  </div>
                )
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DefinitionsView;