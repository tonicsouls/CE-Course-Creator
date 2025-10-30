
import React from 'react';
import { useData } from '../data/DataContext';
import Card from '../components/Card';
import FileInput from '../components/FileInput';
import { AssetType } from '../types';

const ContentLibrary: React.FC = () => {
  const { assets, addAsset } = useData();

  const handleFileSelect = (file: File) => {
    if (file.type.startsWith('text/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        addAsset({
            name: file.name,
            type: AssetType.Text,
            data: content,
        });
      };
      reader.readAsText(file);
    } else {
      // For non-text files, we can't read content, but we can represent it
      // In a real app, this would upload to a cloud storage and save the URL
      addAsset({
          name: file.name,
          type: AssetType.Text, // Representing it as text for now
          data: `[Uploaded File: ${file.name} - Type: ${file.type}]`,
      });
    }
  };

  return (
    <Card title="Content Library">
      <div className="space-y-4">
        <p className="text-gray-400">
          Upload your source materials here, such as text documents. Uploaded content will be added to your Asset Library and become available in the Course Editor.
        </p>

        <FileInput onFileSelect={handleFileSelect} accept=".txt,.md">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M12 15l-4-4m0 0l4-4m-4 4h12" /></svg>
          Upload Text Documents
        </FileInput>

        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-300 mb-3">Recently Added Assets</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {assets.map(asset => (
              <div key={asset.id} className="bg-gray-800 p-3 rounded-lg flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-200">{asset.name}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    asset.type === AssetType.Image ? 'bg-blue-500/50 text-blue-200' :
                    asset.type === AssetType.Video ? 'bg-purple-500/50 text-purple-200' :
                    asset.type === AssetType.Audio ? 'bg-green-500/50 text-green-200' :
                    'bg-gray-500/50 text-gray-200'
                  }`}>{asset.type}</span>
                </div>
              </div>
            ))}
            {assets.length === 0 && (
                <p className="text-gray-500 text-center py-6">Your asset library is empty. Generate or upload some content to get started.</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ContentLibrary;
