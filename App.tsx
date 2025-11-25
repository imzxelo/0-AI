import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { QUESTIONS } from './constants';
import type { Question, Answer, Message } from './types';
import ChatBubble from './components/ChatBubble';
import QuestionRenderer from './components/QuestionRenderer';
import TypingIndicator from './components/TypingIndicator';
import { RobotIcon, UndoIcon } from './components/Icons';
import { generatePrompt, parseStreamingMarkdown } from './services/geminiService';
import { AnimatePresence, motion } from 'framer-motion';

const App: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [answers, setAnswers] = useState<Answer>({});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number | null>(null);
    const [isAiTyping, setIsAiTyping] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<string>('');
    const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'analyzing'>('connecting');

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const isGoingBack = useRef(false);

    // Enhanced scroll logic with delay to ensure DOM update
    const scrollToBottom = () => {
        if (messagesEndRef.current) {
            setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 100);
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isAiTyping, analysisResult, currentQuestionIndex]);
    
    // Main effect to control the conversation flow
    useEffect(() => {
        if (isGoingBack.current) {
            isGoingBack.current = false;
            return;
        }

        if (currentQuestionIndex === null) {
            // Initial intro sequence
            setIsAiTyping(true);
            setTimeout(() => {
                setConnectionStatus('connected');
                setMessages([
                    { sender: 'ai', text: 'システム接続完了。\nAI戦略コンサルタント・モジュール、オンライン。' }, 
                ]);
                
                setTimeout(() => {
                    setMessages(prev => [...prev, { sender: 'ai', text: 'これより、貴社の現状とビジョンに関するヒアリングを開始します。\n\n最適な戦略を構築するため、率直なご意見をお聞かせください。準備はよろしいですか？' }]);
                    setTimeout(() => {
                         setCurrentQuestionIndex(0);
                    }, 1000);
                }, 2000);
            }, 1000);
            return;
        }

        const showQuestionOrFinish = () => {
            if (currentQuestionIndex < QUESTIONS.length) {
                const nextQuestion = QUESTIONS[currentQuestionIndex];
                setMessages(prev => [...prev, { sender: 'ai', question: nextQuestion }]);
                setIsAiTyping(false);
            } else {
                setMessages(prev => [...prev, { sender: 'ai', text: '全項目のヒアリングが完了しました。\nご協力ありがとうございます。\n\n収集データの解析および戦略レポートの生成プロセスを開始します...' }]);
                handleFinalAnalysis();
            }
        };

        if (currentQuestionIndex >= 0) {
            const delay = currentQuestionIndex === 0 ? 800 : 1200;
            setIsAiTyping(true);
            setTimeout(showQuestionOrFinish, delay);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentQuestionIndex]);


    const handleAnswerSubmit = (questionId: string, answer: any) => {
        const newAnswers = { ...answers, [questionId]: answer };
        setAnswers(newAnswers);

        const currentQuestion = QUESTIONS.find(q => q.id === questionId);
        if (!currentQuestion) return;

        let answerText = '';
        if (Array.isArray(answer)) {
            answerText = answer.length > 0 ? answer.join(', ') : '(回答なし)';
        } else if (typeof answer === 'object' && answer !== null) {
             answerText = Object.entries(answer)
                .map(([key, value]) => `[${key}] ${value}`)
                .join('\n');
        }
        else {
            answerText = answer.toString();
        }
        
        setMessages(prev => [...prev, { sender: 'user', text: answerText }]);
        // Small delay before setting next index to allow user to see their own message
        setTimeout(() => {
            setCurrentQuestionIndex(prev => (prev !== null ? prev + 1 : 0));
        }, 500);
    };

    const handleFinalAnalysis = async () => {
        setIsAiTyping(true);
        setConnectionStatus('analyzing');
        try {
            if (!process.env.API_KEY) {
                throw new Error("APIキーが設定されていません。");
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = generatePrompt(answers);
            
            const responseStream = await ai.models.generateContentStream({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            
            let accumulatedText = '';
            for await (const chunk of responseStream) {
                accumulatedText += chunk.text;
                setAnalysisResult(accumulatedText);
            }
            
        } catch (error) {
            console.error('Error during AI analysis:', error);
            setAnalysisResult('システムエラー: 分析プロセスが中断されました。接続状況を確認してください。');
        } finally {
            setIsAiTyping(false);
            setIsFinished(true);
            setConnectionStatus('connected');
        }
    };
    
    const getCurrentQuestion = (): Question | null => {
        if (!isFinished && currentQuestionIndex !== null && currentQuestionIndex < QUESTIONS.length) {
            return QUESTIONS[currentQuestionIndex];
        }
        return null;
    };

    const canGoBack = currentQuestionIndex !== null && currentQuestionIndex > 0 && !isFinished && !isAiTyping;

    const handleBack = () => {
        if (!canGoBack) return;

        const prevQuestionIndex = currentQuestionIndex - 1;
        const questionIdToReAnswer = QUESTIONS[prevQuestionIndex].id;
        const newAnswers = { ...answers };
        delete newAnswers[questionIdToReAnswer];
        setAnswers(newAnswers);

        setMessages(prev => {
            const questionWeAreGoingBackTo = QUESTIONS[prevQuestionIndex];
            const messageIndexOfPrevQuestion = prev.findIndex(m => m.question?.id === questionWeAreGoingBackTo.id);
            if (messageIndexOfPrevQuestion > -1) {
                return prev.slice(0, messageIndexOfPrevQuestion + 1);
            }
            return prev;
        });

        isGoingBack.current = true;
        setCurrentQuestionIndex(prevQuestionIndex);
    };

    const currentQuestion = getCurrentQuestion();
    
    return (
        <div className="flex flex-col h-[100dvh] bg-gray-950 text-gray-50 font-sans selection:bg-cyan-500/30 relative overflow-hidden">
            
            {/* Header - Glassmorphism, Fixed */}
            <header className="flex-none backdrop-blur-md bg-gray-950/70 border-b border-gray-800/50 px-6 py-4 z-50 flex items-center justify-between sticky top-0 w-full">
                <div className="flex items-center gap-4">
                     <button
                        onClick={handleBack}
                        disabled={!canGoBack}
                        className="p-2 rounded-lg text-gray-400 hover:text-cyan-400 hover:bg-gray-800 transition-all disabled:opacity-20 disabled:cursor-not-allowed group border border-transparent hover:border-gray-700"
                        aria-label="Back"
                    >
                        <UndoIcon />
                    </button>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]"></span>
                            <h1 className="text-sm font-bold tracking-widest text-cyan-50 font-mono uppercase">AI Strategy Interface</h1>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 ml-4">
                            <span className={`text-[10px] ${connectionStatus === 'connecting' ? 'text-yellow-500' : 'text-emerald-500'} font-mono tracking-wider`}>
                                {connectionStatus === 'connecting' ? '● CONNECTING...' : 
                                 connectionStatus === 'analyzing' ? '● ANALYZING...' : '● ONLINE'}
                            </span>
                        </div>
                    </div>
                </div>
                {/* Progress Bar */}
                <div className="hidden sm:block w-32 md:w-48">
                    <div className="flex justify-between text-[10px] text-gray-500 mb-1 font-mono">
                        <span>PROGRESS</span>
                        <span>{Math.round(((currentQuestionIndex || 0) / QUESTIONS.length) * 100)}%</span>
                    </div>
                    <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                        <motion.div 
                            className="h-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(((currentQuestionIndex || 0) / QUESTIONS.length) * 100, 100)}%` }}
                            transition={{ duration: 0.5 }}
                        ></motion.div>
                    </div>
                </div>
            </header>

            {/* Main Chat Area */}
            <main className="flex-1 overflow-y-auto relative z-10 px-4 py-8 md:px-6">
                <div className="max-w-4xl mx-auto w-full space-y-8 pb-4">
                    
                    {/* Hero / Intro Visualization */}
                    <AnimatePresence>
                        {messages.length < 2 && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                                transition={{ duration: 0.5 }}
                                className="flex flex-col items-center justify-center py-10"
                            >
                                <motion.div 
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ duration: 0.8, delay: 0.2 }}
                                    className="relative"
                                >
                                    <div className="absolute inset-0 bg-cyan-500/20 blur-[80px] rounded-full"></div>
                                    <div className="relative z-10 drop-shadow-[0_0_50px_rgba(34,211,238,0.2)]">
                                         <RobotIcon 
                                            type={connectionStatus === 'analyzing' ? "analyze" : "wave"} 
                                            size="xl" 
                                         />
                                    </div>
                                    {/* Rotating Tech Ring */}
                                    <div className="absolute inset-[-40px] border border-cyan-800/30 rounded-full animate-[spin_20s_linear_infinite]"></div>
                                    <div className="absolute inset-[-20px] border border-dashed border-cyan-500/20 rounded-full animate-[spin_15s_linear_infinite_reverse]"></div>
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Messages List */}
                    <AnimatePresence mode='popLayout'>
                        {messages.map((msg, index) => (
                            <ChatBubble 
                                key={index} 
                                sender={msg.sender} 
                                isLast={index === messages.length - 1}
                            >
                                {msg.text && <div className="whitespace-pre-wrap leading-relaxed text-gray-200">{msg.text}</div>}
                                {msg.question && (
                                    <div className="flex flex-col gap-3">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/50 border border-cyan-900 px-2 py-0.5 rounded tracking-wider">
                                                QUERY_SEQUENCE_{String(currentQuestionIndex! + 1).padStart(2, '0')}
                                            </span>
                                        </div>
                                        <p className="font-semibold text-lg md:text-xl text-white tracking-tight leading-snug">{msg.question.text}</p>
                                        {msg.question.subText && (
                                            <div className="text-sm text-gray-400 mt-1 pl-3 border-l-2 border-gray-700">
                                                {msg.question.subText}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </ChatBubble>
                        ))}
                    </AnimatePresence>
                    
                    {/* Thinking / Typing State */}
                    {isAiTyping && (
                        <ChatBubble sender="ai">
                            <div className="flex items-center gap-3 py-1 px-1">
                                <TypingIndicator />
                                <span className="text-xs text-cyan-500/80 font-mono tracking-widest uppercase animate-pulse">
                                    {connectionStatus === 'analyzing' ? "Processing Data Streams..." : "Generating Response..."}
                                </span>
                            </div>
                        </ChatBubble>
                    )}
                    
                    {/* Analysis Report */}
                    {analysisResult && (
                        <ChatBubble sender="ai">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-800 pb-4">
                                <div className="p-2 bg-cyan-950 rounded-lg border border-cyan-900 text-cyan-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                                <div>
                                    <div className="text-xs text-cyan-500 font-mono mb-1">CONFIDENTIAL</div>
                                    <div className="font-bold text-white tracking-wide">STRATEGIC ASSESSMENT REPORT</div>
                                </div>
                            </div>
                            <div className="prose prose-invert prose-sm md:prose-base max-w-none 
                                prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-gray-100
                                prose-p:text-gray-300 prose-p:leading-7
                                prose-strong:text-cyan-200 prose-strong:font-bold
                                prose-li:text-gray-300
                                prose-ul:my-4 prose-li:my-1
                                prose-code:text-cyan-300 prose-code:bg-gray-900 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:border prose-code:border-gray-800 prose-code:font-mono prose-code:text-xs" 
                                dangerouslySetInnerHTML={{ __html: parseStreamingMarkdown(analysisResult) }}>
                            </div>
                        </ChatBubble>
                    )}
                    
                    {/* Spacer for auto-scroll target */}
                    <div ref={messagesEndRef} className="h-4 w-full" />
                </div>
            </main>

            {/* Footer - Fixed Input Area */}
            <footer className="flex-none bg-gray-950/80 backdrop-blur-xl border-t border-gray-800/50 p-4 md:p-6 z-40 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
                <div className="max-w-4xl mx-auto w-full min-h-[70px] flex items-center justify-center">
                    <AnimatePresence mode='wait'>
                        {currentQuestion && !isAiTyping && (
                            <motion.div 
                                key={currentQuestion.id}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -15 }}
                                transition={{ duration: 0.3, ease: "easeOut" }}
                                className="w-full"
                            >
                                <QuestionRenderer
                                    question={currentQuestion}
                                    onSubmit={handleAnswerSubmit}
                                />
                            </motion.div>
                        )}
                        {isFinished && (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center gap-4 w-full"
                            >
                                 <button 
                                    onClick={() => window.location.reload()} 
                                    className="px-8 py-3 bg-cyan-950 text-cyan-400 border border-cyan-800/50 rounded-lg hover:bg-cyan-900/50 hover:border-cyan-500/50 transition-all text-sm font-mono flex items-center gap-3 group shadow-lg"
                                 >
                                     <span className="w-2 h-2 bg-cyan-400 rounded-full group-hover:shadow-[0_0_8px_rgba(34,211,238,0.8)] transition-shadow"></span>
                                     START NEW SESSION
                                 </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </footer>
        </div>
    );
};

export default App;