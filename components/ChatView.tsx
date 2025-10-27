import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, Course } from '../types';
import { startChat, sendMessage, generateCourse, ai } from '../services/geminiService';
// FIX: The type 'LiveSession' is not exported from '@google/genai'.
import type { Chat, LiveServerMessage, Blob } from '@google/genai';
import { Modality } from '@google/genai';
import MessageComponent from './Message';
import LoadingSpinner from './LoadingSpinner';
import ChatPreviewModal from './ChatPreviewModal';
import { SendIcon } from './icons/SendIcon';
import { BookIcon } from './icons/BookIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';
import { XIcon } from './icons/XIcon';
import { MicIcon } from './icons/MicIcon';
import { StopIcon } from './icons/StopIcon';
import { EyeIcon } from './icons/EyeIcon';
import { encode, decode, decodeAudioData } from '../utils/audio';

interface ChatViewProps {
  onCourseCreated: (course: Course) => void;
  onBack: () => void;
  initialMessage?: string;
}

const ChatView: React.FC<ChatViewProps> = ({ onCourseCreated, onBack, initialMessage }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hello! I'm Math Mentor AI. How can I help you? You can ask me a homework question, or ask me to create a course (e.g., 'create a course on linear algebra').", sender: 'ai' },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [image, setImage] = useState<{ file: File, preview: string } | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isInitialMessageSent = useRef(false);

  useEffect(() => {
    chatSessionRef.current = startChat();
    if (initialMessage && !isInitialMessageSent.current) {
      setTimeout(() => {
        handleSend(initialMessage);
        isInitialMessageSent.current = true;
      }, 300);
    }
  }, [initialMessage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLive]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage({ file, preview: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async (messageToSend?: string) => {
    const textToSend = messageToSend ?? input;
    if ((!textToSend.trim() && !image) || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), text: textToSend, sender: 'user', imageUrl: image?.preview };
    setMessages(prev => [...prev, userMessage]);

    if (!messageToSend) setInput('');

    let imagePayload: { inlineData: { data: string, mimeType: string } } | undefined = undefined;
    if (image) {
      const base64Data = image.preview.split(',')[1];
      imagePayload = {
        inlineData: {
          data: base64Data,
          mimeType: image.file.type,
        }
      }
    }
    setImage(null);
    setIsLoading(true);

    if (chatSessionRef.current) {
      try {
        const { text: responseText, glossary } = await sendMessage(chatSessionRef.current, textToSend, imagePayload);
        const courseRequestMatch = responseText.match(/^COURSE_GEN_REQUEST:\s*(.*)$/);

        if (courseRequestMatch && courseRequestMatch[1]) {
          const topic = courseRequestMatch[1].trim();
          const systemMessage: Message = { id: Date.now().toString() + '-sys', text: `Generating a course on "${topic}"... This may take a moment.`, sender: 'system' };
          setMessages(prev => [...prev, systemMessage]);

          try {
            const courseData = await generateCourse(topic, 'undergraduate', '');
            onCourseCreated(courseData);
          } catch (err) {
            const errorMessage: Message = { id: Date.now().toString() + '-err', text: err instanceof Error ? err.message : "Sorry, I couldn't create that course. Please try again.", sender: 'ai' };
            setMessages(prev => [...prev, errorMessage]);
          }
        } else {
          const aiMessage: Message = { id: Date.now().toString() + '-ai', text: responseText, sender: 'ai', glossary };
          setMessages(prev => [...prev, aiMessage]);
        }
      } catch (err) {
        const errorMessage: Message = { id: Date.now().toString() + '-err', text: err instanceof Error ? err.message : "An unknown error occurred.", sender: 'ai' };
        setMessages(prev => [...prev, errorMessage]);
      }
    }
    setIsLoading(false);
  };

  const handleToggleLive = () => setIsLive(prev => !prev);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-800">
      {showPreview && <ChatPreviewModal content={input} onClose={() => setShowPreview(false)} />}
      <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
        <button onClick={onBack} className="flex items-center space-x-2 text-blue-500 hover:underline">
          <ChevronLeftIcon className="w-5 h-5" />
          <span>Menu</span>
        </button>
        <div className="flex items-center space-x-3">
          <BookIcon className="w-8 h-8 text-blue-500" />
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">{isLive ? 'Live Conversation' : 'AI Chat'}</h1>
        </div>
        <div className="w-20"></div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {!isLive && messages.map(msg => <MessageComponent key={msg.id} message={msg} />)}
        {isLoading && !isLive && (
          <div className="flex justify-center py-4">
            <LoadingSpinner />
          </div>
        )}
        {isLive && <LiveConversation onMessage={(msg) => setMessages(prev => [...prev, msg])} />}
        <div ref={messagesEndRef} />
      </main>

      <footer className="p-4 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        {image && (
          <div className="relative max-w-xs mb-2">
            <img src={image.preview} alt="Preview" className="rounded-lg h-24 w-auto" />
            <button onClick={() => setImage(null)} className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1"><XIcon className="w-4 h-4" /></button>
          </div>
        )}
        <form onSubmit={handleFormSubmit} className="flex items-center space-x-2 max-w-4xl mx-auto">
          <button type="button" onClick={() => fileInputRef.current?.click()} className="p-3 text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" aria-label="Attach file"><PaperclipIcon className="w-6 h-6" /></button>
          <div className="relative flex-1">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a math question..." className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow pr-12" disabled={isLoading} />
            {input && (
                <button type="button" onClick={() => setShowPreview(true)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 dark:text-slate-400 hover:text-blue-500 rounded-full" aria-label="Preview message">
                    <EyeIcon className="w-5 h-5" />
                </button>
            )}
          </div>
          <button type="submit" disabled={isLoading || (!input.trim() && !image)} className="p-3 bg-blue-500 text-white rounded-full disabled:bg-slate-400 dark:disabled:bg-slate-600 hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800" aria-label="Send message"><SendIcon className="w-6 h-6" /></button>
          <button type="button" onClick={handleToggleLive} className={`p-3 rounded-full transition-colors ${isLive ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`} aria-label={isLive ? 'Stop live conversation' : 'Start live conversation'}>{isLive ? <StopIcon className="w-6 h-6" /> : <MicIcon className="w-6 h-6" />}</button>
        </form>
      </footer>
    </div>
  );
};

const LiveConversation: React.FC<{ onMessage: (msg: Message) => void }> = ({ onMessage }) => {
  const [transcription, setTranscription] = useState<{ user: string, ai: string }>({ user: '', ai: '' });
  const [status, setStatus] = useState<'connecting' | 'listening' | 'error' | 'closed'>('connecting');
  // FIX: The type 'LiveSession' is not exported. Using 'any' as a fallback.
  const sessionRef = useRef<Promise<any> | null>(null);

  useEffect(() => {
    let inputAudioContext: AudioContext;
    let outputAudioContext: AudioContext;
    let nextStartTime = 0;
    const sources = new Set<AudioBufferSourceNode>();

    const connect = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setStatus('listening');

        inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const outputNode = outputAudioContext.createGain();

        const sessionPromise = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          callbacks: {
            onopen: () => {
              const source = inputAudioContext.createMediaStreamSource(stream);
              const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
              scriptProcessor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const pcmBlob: Blob = { data: encode(new Uint8Array(new Int16Array(inputData.map(v => v * 32768)).buffer)), mimeType: 'audio/pcm;rate=16000' };
                sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
              };
              source.connect(scriptProcessor);
              scriptProcessor.connect(inputAudioContext.destination);
            },
            onmessage: async (message: LiveServerMessage) => {
              if (message.serverContent?.inputTranscription) {
                const text = message.serverContent.inputTranscription.text;
                setTranscription(prev => ({ ...prev, user: prev.user ? prev.user + ' ' + text : text }));
              }
              if (message.serverContent?.outputTranscription) {
                const text = message.serverContent.outputTranscription.text;
                setTranscription(prev => ({ ...prev, ai: prev.ai ? prev.ai + ' ' + text : text }));
              }
              if (message.serverContent?.turnComplete) {
                setTranscription(prev => {
                  if (prev.user) onMessage({ id: Date.now().toString(), sender: 'user', text: prev.user });
                  if (prev.ai) onMessage({ id: Date.now().toString() + '-ai', sender: 'ai', text: prev.ai });
                  return { user: '', ai: '' };
                });
              }

              const audio = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
              if (audio) {
                nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                const audioBuffer = await decodeAudioData(decode(audio), outputAudioContext, 24000, 1);
                const source = outputAudioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputNode);
                source.addEventListener('ended', () => sources.delete(source));
                source.start(nextStartTime);
                nextStartTime += audioBuffer.duration;
                sources.add(source);
              }
            },
            onerror: (e: ErrorEvent) => {
              console.error('Live API Error:', e);
              setStatus('error');
              onMessage({ id: Date.now().toString(), sender: 'system', text: 'Live connection error. Please try again.' });
            },
            onclose: () => {
              setStatus('closed');
            },
          },
          config: {
            responseModalities: [Modality.AUDIO],
            inputAudioTranscription: {},
            outputAudioTranscription: {},
          },
        });
        sessionRef.current = sessionPromise;
      } catch (err) {
        console.error("Microphone access denied:", err);
        setStatus('error');
        onMessage({ id: Date.now().toString(), sender: 'system', text: 'Microphone access was denied. Please enable it in your browser settings.' });
      }
    };

    connect();

    return () => {
      sessionRef.current?.then(session => session.close());
      inputAudioContext?.close();
      outputAudioContext?.close();
      sources.forEach(source => source.stop());
    };
  }, [onMessage]);

  return (
    <div className="text-center p-8 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
      <MicIcon className={`w-16 h-16 mx-auto mb-4 ${status === 'listening' ? 'text-green-500 animate-pulse' : 'text-slate-400'}`} />
      <h2 className="text-xl font-semibold mb-2">{status === 'listening' ? 'Listening...' : status === 'connecting' ? 'Connecting...' : 'Connection Closed'}</h2>
      <p className="text-slate-500 dark:text-slate-400">Speak now to have a conversation with the AI.</p>
      <div className="mt-6 text-left space-y-4">
        {transcription.user && <p><strong className="text-blue-500">You:</strong> {transcription.user}</p>}
        {transcription.ai && <p><strong className="text-green-500">AI:</strong> {transcription.ai}</p>}
      </div>
    </div>
  );
};

export default ChatView;