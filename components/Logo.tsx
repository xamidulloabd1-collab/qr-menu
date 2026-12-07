import React from 'react';

export function Logo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
    >
      <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="6" opacity="0.2" />
      <circle cx="50" cy="50" r="35" stroke="currentColor" strokeWidth="2" opacity="0.4" />
      <rect x="25" y="25" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="4" />
      <rect x="55" y="25" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="4" />
      <rect x="25" y="55" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="4" />
      <rect x="55" y="55" width="20" height="20" rx="4" fill="#10B981" />
      <path d="M45 45 L55 55" stroke="#F97316" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
