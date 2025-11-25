import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { Question } from '../types';
import { QuestionType } from '../types';

interface QuestionRendererProps {
    question: Question;
    onSubmit: (questionId: string, answer: any) => void;
}

const QuestionRenderer: React.FC<QuestionRendererProps> = ({ question, onSubmit }) => {
    const [textAnswer, setTextAnswer] = useState('');
    const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
    const [matrixAnswers, setMatrixAnswers] = useState<Record<string, string>>({});

    useEffect(() => {
        setTextAnswer('');
        setSelectedOptions([]);
        setMatrixAnswers({});
    }, [question.id]);

    const handleMultipleChoiceChange = (option: string) => {
        setSelectedOptions(prev =>
            prev.includes(option)
                ? prev.filter(item => item !== option)
                : [...prev, option]
        );
    };

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        switch (question.type) {
            case QuestionType.TEXT:
                if (textAnswer.trim()) onSubmit(question.id, textAnswer);
                break;
            case QuestionType.SINGLE_CHOICE:
                break;
            case QuestionType.MULTIPLE_CHOICE:
                if (selectedOptions.length > 0) onSubmit(question.id, selectedOptions);
                break;
            case QuestionType.MATRIX_SINGLE_CHOICE:
                if (question.matrixItems && Object.keys(matrixAnswers).length === question.matrixItems.length) {
                    onSubmit(question.id, matrixAnswers);
                }
                break;
        }
    };
    
    const renderSubmitButton = (text: string = 'Submit', disabled: boolean = false) => (
         <motion.button
            whileHover={!disabled ? { scale: 1.02 } : {}}
            whileTap={!disabled ? { scale: 0.98 } : {}}
            type="submit"
            disabled={disabled}
            className={`
                px-6 py-3.5 font-semibold rounded-lg shadow-md transition-all duration-200 flex items-center justify-center gap-2 tracking-wide text-sm whitespace-nowrap
                ${disabled 
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700' 
                    : 'bg-cyan-600 text-white hover:bg-cyan-500 border border-cyan-400/30 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                }
            `}
        >
            {text}
            {!disabled && (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
            )}
        </motion.button>
    );

    switch (question.type) {
        case QuestionType.TEXT:
            return (
                <form onSubmit={handleSubmit} className="w-full flex flex-col md:flex-row gap-3">
                    <div className="flex-grow relative group">
                        <input
                            type="text"
                            value={textAnswer}
                            onChange={e => setTextAnswer(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-5 py-4 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-white placeholder-gray-500 transition-all text-base shadow-inner"
                            placeholder="回答を入力してください..."
                            autoFocus
                        />
                    </div>
                     <div className="flex-shrink-0 flex items-stretch gap-2 justify-end">
                         {question.allowUnsure && (
                             <button
                                type="button"
                                onClick={() => onSubmit(question.id, '不明')}
                                className="px-5 py-3.5 bg-gray-800 text-gray-400 font-medium rounded-lg hover:bg-gray-700 hover:text-white transition-colors border border-gray-700 whitespace-nowrap text-sm"
                            >
                                不明
                            </button>
                        )}
                        {renderSubmitButton('送信', !textAnswer.trim())}
                    </div>
                </form>
            );

        case QuestionType.SINGLE_CHOICE:
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                    {question.options?.map((option, idx) => (
                        <motion.button
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            whileHover={{ scale: 1.01, backgroundColor: 'rgba(30, 41, 59, 1)' }}
                            whileTap={{ scale: 0.99 }}
                            key={option}
                            onClick={() => onSubmit(question.id, option)}
                            className="text-left px-5 py-4 bg-gray-900/80 border border-gray-700 rounded-lg hover:border-cyan-500 hover:shadow-[0_0_15px_rgba(6,182,212,0.1)] transition-all group flex items-center justify-between"
                        >
                            <span className="text-gray-200 group-hover:text-cyan-50 font-medium">{option}</span>
                            <div className="w-4 h-4 rounded-full border border-gray-600 group-hover:border-cyan-500 group-hover:bg-cyan-500/20"></div>
                        </motion.button>
                    ))}
                </div>
            );

        case QuestionType.MULTIPLE_CHOICE:
            return (
                <form onSubmit={handleSubmit} className="w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                        {question.options?.map((option, idx) => (
                            <motion.label 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                key={option} 
                                className={`
                                    relative px-5 py-4 rounded-lg border cursor-pointer transition-all duration-200 flex items-center justify-between group select-none
                                    ${selectedOptions.includes(option) 
                                        ? 'bg-cyan-950/30 border-cyan-500/60 shadow-[inset_0_0_20px_rgba(6,182,212,0.05)]' 
                                        : 'bg-gray-900/60 border-gray-700 hover:border-gray-500 hover:bg-gray-800'
                                    }
                                `}
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedOptions.includes(option)}
                                    onChange={() => handleMultipleChoiceChange(option)}
                                    className="hidden"
                                />
                                <span className={`text-sm font-medium ${selectedOptions.includes(option) ? 'text-cyan-50' : 'text-gray-300'}`}>{option}</span>
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedOptions.includes(option) ? 'bg-cyan-600 border-cyan-600' : 'border-gray-600 bg-gray-800'}`}>
                                    {selectedOptions.includes(option) && (
                                        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                    )}
                                </div>
                            </motion.label>
                        ))}
                    </div>
                     <div className="flex justify-end w-full">
                        {renderSubmitButton('選択を確定', selectedOptions.length === 0)}
                     </div>
                </form>
            );

        case QuestionType.MATRIX_SINGLE_CHOICE:
             const isComplete = question.matrixItems ? Object.keys(matrixAnswers).length === question.matrixItems.length : false;
            return (
                <form onSubmit={handleSubmit} className="w-full space-y-4">
                    <div className="bg-gray-900/50 p-2 rounded-xl border border-gray-800 max-h-[40vh] overflow-y-auto custom-scrollbar">
                        {question.matrixItems?.map((item, index) => (
                            <div key={item.id} className={`p-4 ${index !== 0 ? 'border-t border-gray-800' : ''}`}>
                                <p className="mb-3 text-sm font-medium text-cyan-100">{item.text}</p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                    {item.options.map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => setMatrixAnswers(prev => ({ ...prev, [item.text]: option }))}
                                            className={`
                                                relative w-full text-xs text-center px-2 py-3 rounded-md border transition-all duration-200
                                                ${matrixAnswers[item.text] === option 
                                                    ? 'bg-cyan-700 text-white border-cyan-600 shadow-md ring-1 ring-cyan-500/50' 
                                                    : 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700 hover:text-gray-200'
                                                }
                                            `}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                     <div className="flex justify-end pt-2">
                        {renderSubmitButton('評価を完了', !isComplete)}
                     </div>
                </form>
            );

        default:
            return null;
    }
};

export default QuestionRenderer;