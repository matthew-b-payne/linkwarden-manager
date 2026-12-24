import React from 'react';

interface Props {
  title: string;
  actionLabel: string;
  onAction: () => void;
  children: React.ReactNode;
}

// Fills the popup in place of the library while the extension can't reach a Linkwarden yet.
export const SetupScreen = ({ title, actionLabel, onAction, children }: Props) => (
  <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-base-200 text-base-content">
    <img src='/assets/icon-128.png' width='64' height='64' alt='' />
    <h1 className="mt-4 text-lg font-semibold">{title}</h1>
    <p className="mt-2 max-w-sm text-sm text-muted">{children}</p>
    <button
      type="button"
      onClick={onAction}
      className="mt-5 px-4 py-2 rounded-md bg-primary hover:bg-primary-hover text-primary-content text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
    >
      {actionLabel}
    </button>
  </div>
);
