import React from 'react';

const TraceabilityIcon: React.FC = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className="h-6 w-6"
        viewBox="0 0 24 24" 
        strokeWidth="1.5" 
        stroke="currentColor" 
        fill="none" 
        strokeLinecap="round" 
        strokeLinejoin="round"
    >
        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
        <path d="M17.5 13.5l2.5 -2.5l-4 -4l-2.5 2.5" />
        <path d="M15 16l-3 -3l-2.5 2.5" />
        <path d="M6 13l3 -3" />
        <path d="M12.5 5.5l4 4" />
        <path d="M10 18l-4 -4" />
        <path d="M3 21l3 -3" />
    </svg>
);

export default TraceabilityIcon;
