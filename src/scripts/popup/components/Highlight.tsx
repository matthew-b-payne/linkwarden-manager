import React from 'react';

interface Props {
  text: string;
  match?: string;
}

// Marks every case-insensitive occurrence of `match` in `text`.
export const Highlight = ({ text, match }: Props) => {
  if (!match) {
    return <>{text}</>;
  }
  // the capture group makes split() keep the matches, at the odd positions
  const parts = text.split(new RegExp(`(${match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1
          ? <mark key={index} className="bg-primary/25 text-inherit rounded-sm">{part}</mark>
          : part,
      )}
    </>
  );
};
