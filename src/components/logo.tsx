import React from 'react';

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
    >
      <path d="M85,30 H75 V20 A5,5 0 0 0 70,15 H30 A5,5 0 0 0 25,20 V30 H15 A5,5 0 0 0 10,35 V45 H90 V35 A5,5 0 0 0 85,30 Z"></path>
      <path d="M20,50 L30,80 A5,5 0 0 0 35,85 H65 A5,5 0 0 0 70,80 L80,50 H20 Z"></path>
      <path d="M55,2 H45 V18 H30 V28 H45 V42 H55 V28 H70 V18 H55 Z" transform="rotate(10 50 22)"></path>
    </svg>
  );
}