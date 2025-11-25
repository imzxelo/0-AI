
import React from 'react';

const TypingIndicator: React.FC = () => {
    return (
        <div className="flex items-center gap-1">
            <div className="w-1 h-3 bg-cyan-400/80 animate-[pulse_1s_ease-in-out_infinite] [animation-delay:0ms]"></div>
            <div className="w-1 h-5 bg-cyan-400/80 animate-[pulse_1s_ease-in-out_infinite] [animation-delay:150ms]"></div>
            <div className="w-1 h-3 bg-cyan-400/80 animate-[pulse_1s_ease-in-out_infinite] [animation-delay:300ms]"></div>
        </div>
    );
};

export default TypingIndicator;
