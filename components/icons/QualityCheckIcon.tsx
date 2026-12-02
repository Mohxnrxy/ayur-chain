import React from 'react';

const QualityCheckIcon: React.FC = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className="h-8 w-8"
        viewBox="0 0 24 24" 
        strokeWidth="1.5" 
        stroke="currentColor" 
        fill="none" 
        strokeLinecap="round" 
        strokeLinejoin="round"
    >
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M15 12h5" />
        <path d="M15 15h5" />
        <path d="M15 9h5" />
        <path d="M4 12v-6a2 2 0 0 1 2 -2h2" />
        <path d="M4 12v6a2 2 0 0 0 2 2h2" />
        <path d="M12 4h-2a2 2 0 0 0 -2 2v2" />
        <path d="M12 20h-2a2 2 0 0 1 -2 -2v-2" />
        <path d="M10 11l-2 2l-2 -2" />
    </svg>
);

export default QualityCheckIcon;
