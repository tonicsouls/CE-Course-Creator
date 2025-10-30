
import React, { useRef } from 'react';

interface FileInputProps {
  onFileSelect: (file: File) => void;
  accept: string;
  children: React.ReactNode;
}

const FileInput: React.FC<FileInputProps> = ({ onFileSelect, accept, children }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onFileSelect(event.target.files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={accept}
        className="hidden"
      />
      <button
        onClick={handleClick}
        className="w-full flex items-center justify-center px-4 py-3 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:bg-gray-700/50 hover:border-gray-500 transition-colors duration-200"
      >
        {children}
      </button>
    </div>
  );
};

export default FileInput;
