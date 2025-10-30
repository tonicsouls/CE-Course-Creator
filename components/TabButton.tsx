
import React from 'react';

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  // FIX: Use React.ReactElement instead of JSX.Element to resolve namespace error.
  icon: React.ReactElement;
}

const TabButton: React.FC<TabButtonProps> = ({ label, isActive, onClick, icon }) => {
  const activeClasses = 'bg-brand-primary/20 text-brand-primary border-brand-primary';
  const inactiveClasses = 'text-gray-400 border-transparent hover:bg-gray-700/50 hover:text-gray-200';

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center text-left px-4 py-3 rounded-lg border-l-4 font-medium transition-all duration-200 ${isActive ? activeClasses : inactiveClasses}`}
    >
      {icon}
      {label}
    </button>
  );
};

export default TabButton;
