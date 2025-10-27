
import React, { useEffect, useRef, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeBreaks from 'rehype-breaks';
import AnnotationCard from './AnnotationCard';
import { SavedFact } from '../types';

const annotationRegex = /&&%([\s\S]*?)%&&/g;
const factRegex = /##%([\s\S]*?)%##/g;
const foldableRegex = /:::\s*(.*?)\n([\s\S]*?):::/g;

// FIX: Added ParsedMarkdownProps interface to define props for the component.
interface ParsedMarkdownProps {
  markdown: string;
}

const EmbeddedFactCard: React.FC<{ fact: SavedFact }> = ({ fact }) => {
    const contentRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (contentRef.current && (window as any).MathJax) {
            (window as any).MathJax.typesetPromise([contentRef.current]).catch(console.error);
        }
    }, [fact.content]);

    return (
        <div ref={contentRef} className="theorem-box not-prose my-4">
            <div dangerouslySetInnerHTML={{ __html: fact.content }} />
            <p className="text-xs text-right mt-2 text-slate-500 dark:text-slate-400 italic">
                Saved from: {fact.source.courseTitle} - {fact.source.sectionTitle}
            </p>
        </div>
    );
};


const ParsedMarkdown = React.memo(({ markdown }: ParsedMarkdownProps) => {
    const contentRef = useRef<HTMLDivElement>(null);

    const combinedRegex = /(?:&&%([\s\S]*?)%&&)|(?:##%([\s\S]*?)%##)/g;

    const processedMarkdownForFoldables = useMemo(() => {
         return markdown.replace(foldableRegex, (match, title, content) => {
            const sanitizedTitle = title.trim().replace(/</g, "&lt;").replace(/>/g, "&gt;");
            return `<details><summary>${sanitizedTitle}</summary>\n\n${content.trim()}\n\n</details>`;
         });
    }, [markdown]);

    useEffect(() => {
        if (contentRef.current && (window as any).MathJax) {
            (window as any).MathJax.typesetPromise([contentRef.current]).catch(console.error);
        }
    }, [processedMarkdownForFoldables]);

    const renderedParts = useMemo(() => {
        const parts: (string | React.ReactNode)[] = [];
        let lastIndex = 0;
        
        for (const match of processedMarkdownForFoldables.matchAll(combinedRegex)) {
            const [fullMatch, annotationJson, factJson] = match;
            
            if (match.index! > lastIndex) {
                parts.push(processedMarkdownForFoldables.substring(lastIndex, match.index));
            }

            try {
                if (annotationJson) {
                    const data = JSON.parse(annotationJson);
                    parts.push(
                        <div key={`ann-${match.index}`} className="my-4 not-prose">
                            <AnnotationCard {...data} isEmbedded={true} isCollapsible={false} />
                        </div>
                    );
                } else if (factJson) {
                    const factData = JSON.parse(factJson);
                    parts.push(<EmbeddedFactCard key={`fact-${match.index}`} fact={factData} />);
                }
            } catch (e) {
                console.error("Failed to parse embedded JSON", e, "String was:", annotationJson || factJson);
                parts.push(
                    <div key={`error-${match.index}`} className="my-4 p-2 bg-red-100 dark:bg-red-900/50 rounded text-red-500 text-sm">
                        Error rendering embedded content.
                    </div>
                );
            }
            lastIndex = match.index! + fullMatch.length;
        }

        if (lastIndex < processedMarkdownForFoldables.length) {
            parts.push(processedMarkdownForFoldables.substring(lastIndex));
        }

        const components = {
            table: ({node, ...props}: {node: any, [key: string]: any}) => (
                <div className="table-box not-prose">
                    <table {...props} />
                </div>
            ),
        };

        return parts.map((part, index) => {
            if (typeof part === 'string') {
                 return <ReactMarkdown key={`text-${index}`} rehypePlugins={[rehypeRaw, rehypeBreaks]} children={part} components={components} />;
            }
            return part;
        });
    }, [processedMarkdownForFoldables]);


    return <div ref={contentRef}>{renderedParts}</div>;
});

export default ParsedMarkdown;