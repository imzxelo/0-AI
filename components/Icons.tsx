
import React, { useState } from 'react';

export const RobotIcon = ({ type = 'wave', size = 'sm' }: { type?: 'wave' | 'happy' | 'analyze', size?: 'sm' | 'lg' | 'xl' }) => {
    const [imgError, setImgError] = useState(false);

    // 3D Robot Icons 
    const srcMap = {
        wave: 'https://cdn-icons-png.flaticon.com/512/4712/4712038.png', 
        happy: 'https://cdn-icons-png.flaticon.com/512/4712/4712109.png', 
        analyze: 'https://cdn-icons-png.flaticon.com/512/4712/4712139.png' 
    };

    const sizeClasses = {
        sm: 'w-10 h-10',
        lg: 'w-32 h-32',
        xl: 'w-48 h-48 md:w-64 md:h-64'
    };

    if (imgError) {
        return <BotIconFallback size={size} />;
    }

    return (
        <img 
            src={srcMap[type]} 
            alt={`AI Robot ${type}`} 
            className={`${sizeClasses[size]} object-contain drop-shadow-[0_0_15px_rgba(34,211,238,0.4)]`}
            onError={() => setImgError(true)}
        />
    );
};

// Fallback SVG
const BotIconFallback = ({ size }: { size: string }) => {
    const pixelSize = size === 'sm' ? 24 : size === 'lg' ? 48 : 64;
    return (
        <div className={`flex items-center justify-center bg-slate-900 rounded-lg border border-cyan-500/50 ${size === 'sm' ? 'p-1' : 'p-4'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width={pixelSize} height={pixelSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400">
                <rect x="4" y="8" width="16" height="12" rx="2" />
                <path d="M12 2v6" />
                <path d="M7 4h10" />
                <path d="M9 13v2" />
                <path d="M15 13v2" />
                <path d="M9 9h.01" />
                <path d="M15 9h.01" />
            </svg>
        </div>
    );
};

export const UserIcon = () => (
    <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white rounded-full">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
    </div>
);

export const UndoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 14 4 9l5-5"/>
        <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/>
    </svg>
);
