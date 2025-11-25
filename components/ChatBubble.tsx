import React from 'react';
import { motion } from 'framer-motion';
import { RobotIcon, UserIcon } from './Icons';

interface ChatBubbleProps {
    sender: 'ai' | 'user';
    children: React.ReactNode;
    isLast?: boolean;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ sender, children, isLast }) => {
    const isAi = sender === 'ai';

    return (
        <motion.div 
            initial={{ opacity: 0, x: isAi ? -20 : 20, y: 10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`flex items-start gap-3 md:gap-5 w-full mb-8 ${isAi ? 'justify-start' : 'justify-end'}`}
        >
            {isAi && (
                <div className="flex-shrink-0 mt-1 relative z-10 w-10 h-10 md:w-12 md:h-12 flex justify-center items-center">
                    <div className="relative group cursor-pointer">
                        <RobotIcon type="wave" size="sm" />
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-gray-950 rounded-full"></div>
                    </div>
                </div>
            )}
            
            <div className={`
                relative max-w-[85%] md:max-w-2xl p-6 rounded-2xl shadow-sm backdrop-blur-sm border
                ${isAi 
                    ? 'bg-gray-900/60 border-gray-800 text-gray-100 rounded-tl-none' 
                    : 'bg-gradient-to-br from-cyan-600 to-blue-700 border-transparent text-white rounded-tr-none shadow-[0_4px_20px_rgba(6,182,212,0.2)]'
                }
            `}>
                {children}
            </div>

            {!isAi && (
                 <div className="flex-shrink-0 mt-1 w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center overflow-hidden shadow-lg">
                    <UserIcon />
                </div>
            )}
        </motion.div>
    );
};

export default ChatBubble;