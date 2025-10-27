
import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeBreaks from 'rehype-breaks';
import { Message } from '../types';
import { generateSpeech } from '../services/geminiService';
import { decode } from '../utils/audio';
import { SpeakerIcon } from './icons/SpeakerIcon';
import LoadingSpinner from './LoadingSpinner';

interface MessageProps {
  message: Message;
}

// A new component for the tooltip-enabled term
const GlossaryTerm: React.FC<{ term: string; definition: string }> = ({ term, definition }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <span className="relative inline-block" onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}>
      <button
        onClick={() => setShowTooltip(s => !s)}
        className="text-blue-500 dark:text-blue-400 font-semibold border-b-2 border-dotted border-blue-400 cursor-pointer focus:outline-none"
        aria-describedby={`tooltip-for-${term.replace(/\s+/g, '-')}`}
      >
        {term}
      </button>
      {showTooltip && (
        <div
          id={`tooltip-for-${term.replace(/\s+/g, '-')}`}
          role="tooltip"
          className="absolute z-10 w-64 p-3 text-sm font-light text-slate-800 bg-white border border-slate-200 rounded-lg shadow-lg dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200 bottom-full mb-2 left-1/2 -translate-x-1/2 transition-opacity"
        >
          {definition}
        </div>
      )}
    </span>
  );
};


const MessageComponent: React.FC<MessageProps> = ({ message }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const isUser = message.sender === 'user';
  const isSystem = message.sender === 'system';
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current && (window as any).MathJax) {
      (window as any).MathJax.typesetPromise([contentRef.current]).catch((err: any) => console.error('MathJax typeset error:', err));
    }
  }, [message.text, message.glossary]);

  const handleTTS = async () => {
    if (isSpeaking) return;
    setIsSpeaking(true);
    const audioData = await generateSpeech(message.text);
    if (audioData) {
      try {
        const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const decodedData = decode(audioData);
        const dataInt16 = new Int16Array(decodedData.buffer);
        const frameCount = dataInt16.length;
        const buffer = outputAudioContext.createBuffer(1, frameCount, 24000);
        const channelData = buffer.getChannelData(0);
        for (let i = 0; i < frameCount; i++) {
          channelData[i] = dataInt16[i] / 32768.0;
        }
        const source = outputAudioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(outputAudioContext.destination);
        source.start();
        source.onended = () => {
          setIsSpeaking(false);
        };
      } catch (e) {
        console.error("Error playing audio:", e);
        setIsSpeaking(false);
      }
    } else {
      setIsSpeaking(false);
    }
  };

  const renderContent = () => {
    const { text, glossary } = message;

    if (isUser || !glossary || Object.keys(glossary).length === 0) {
      return <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{text}</ReactMarkdown>;
    }

    const terms = Object.keys(glossary).sort((a, b) => b.length - a.length);
    if (terms.length === 0) {
      return <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeBreaks]}>{text}</ReactMarkdown>;
    }

    // Regex to match whole words/phrases, avoiding matches inside other words or markdown links.
    const regex = new RegExp(`\\b(${terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'g');

    const textWithGlossaryLinks = text.replace(regex, (match) => {
      // Check if the match is one of our glossary terms before wrapping
      if (glossary[match]) {
        return `[${match}](glossary://${encodeURIComponent(match)})`;
      }
      return match;
    });

    return (
      <ReactMarkdown
        rehypePlugins={[rehypeRaw, rehypeBreaks]}
        components={{
          a: ({ node, ...props }) => {
            if (props.href?.startsWith('glossary://')) {
              const term = decodeURIComponent(props.href.substring(11));
              if (glossary[term]) {
                return <GlossaryTerm term={term} definition={glossary[term]} />;
              }
            }
            return <a {...props} target="_blank" rel="noopener noreferrer" />;
          }
        }}
      >
        {textWithGlossaryLinks}
      </ReactMarkdown>
    );
  };


  if (isSystem) {
    return (
      <div className="text-center my-4">
        <p className="text-sm text-slate-500 dark:text-slate-400 italic px-4 py-2 bg-slate-100 dark:bg-slate-700 rounded-full inline-block">
          {message.text}
        </p>
      </div>
    );
  }

  return (
    <div className={`flex items-start gap-3 my-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-blue-500 flex-shrink-0 flex items-center justify-center text-white font-bold text-sm">
          AI
        </div>
      )}
      <div
        className={`max-w-xl flex flex-col gap-2 p-0 rounded-2xl shadow-sm ${
          isUser
            ? 'bg-blue-500 rounded-br-lg'
            : 'bg-slate-100 dark:bg-slate-700 rounded-bl-lg'
          }`}
      >
        {message.imageUrl && (
          <img src={message.imageUrl} alt="User upload" className="rounded-t-2xl max-h-80 w-full object-cover" />
        )}
        <div ref={contentRef} className={`px-4 py-3 ${isUser ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
          <div className="prose prose-slate dark:prose-invert prose-p:my-2 prose-pre:bg-slate-200 dark:prose-pre:bg-slate-600 prose-pre:text-sm prose-pre:p-2 prose-pre:rounded-md">
            {renderContent()}
          </div>
        </div>
        {!isUser && message.text && (
          <div className="px-4 pb-3">
            <button onClick={handleTTS} disabled={isSpeaking} className="text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 disabled:opacity-50 transition-colors">
              {isSpeaking ? <LoadingSpinner message="Speaking..." /> : <SpeakerIcon className="w-5 h-5" />}
            </button>
          </div>
        )}
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-600 flex-shrink-0 flex items-center justify-center text-white font-bold text-sm">
          U
        </div>
      )}
    </div>
  );
};

export default MessageComponent;