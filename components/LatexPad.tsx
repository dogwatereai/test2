
import React, { useState, useEffect, useRef } from 'react';
import { LATEX_SYMBOLS } from '../data/latexSymbols';
import type { Symbol as LatexSymbol } from '../data/latexSymbols';

interface LatexPadProps {
    onSymbolClick: (symbol: LatexSymbol) => void;
}

const LatexPad: React.FC<LatexPadProps> = ({ onSymbolClick }) => {
    const [activeTab, setActiveTab] = useState(LATEX_SYMBOLS[0].name);
    const symbolsContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (symbolsContainerRef.current && (window as any).MathJax) {
            (window as any).MathJax.typesetPromise([symbolsContainerRef.current]).catch((err: any) => console.error('MathJax typeset symbols error:', err));
        }
    }, [activeTab]);

    return (
        <div className="shrink-0 border border-slate-200 dark:border-slate-700 rounded-lg">
            <div className="border-b border-slate-200 dark:border-slate-700">
                <nav className="-mb-px flex space-x-2 px-2 overflow-x-auto" aria-label="Tabs">
                    {LATEX_SYMBOLS.map((category) => (
                        <button
                            key={category.name}
                            onClick={() => setActiveTab(category.name)}
                            data-active={activeTab === category.name}
                            className="calculator-pad-tab whitespace-nowrap py-2 px-1 border-b-2 font-medium text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                        >
                            {category.name}
                        </button>
                    ))}
                </nav>
            </div>
            <div ref={symbolsContainerRef} className="p-2 grid grid-cols-8 gap-1 bg-slate-50 dark:bg-slate-900/50 rounded-b-md">
                {LATEX_SYMBOLS.find(c => c.name === activeTab)?.symbols.map(symbol => (
                    <button
                        key={symbol.name}
                        onClick={() => onSymbolClick(symbol)}
                        title={symbol.name}
                        className="calculator-pad-symbol-button p-2 text-base text-center bg-slate-200 dark:bg-slate-700 rounded-md hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                    >
                        {`$${symbol.render}$`}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default LatexPad;
