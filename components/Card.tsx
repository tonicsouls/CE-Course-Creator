
import React, { ReactNode } from 'react';

interface CardProps {
  title: string;
  children: ReactNode;
}

const Card: React.FC<CardProps> = ({ title, children }) => {
  return (
    <div className="bg-black/60 backdrop-blur-sm border border-gray-800 rounded-xl shadow-2xl overflow-hidden animate-fade-in">
      <div className="p-6 border-b border-gray-800">
        <h2 className="text-xl font-semibold text-gray-100">{title}</h2>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};

export default Card;