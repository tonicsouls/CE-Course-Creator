
import React, { useState } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { fileToBase64 } from '../utils/fileUtils';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import FileInput from '../components/FileInput';
import { useData } from '../data/DataContext';
import { AssetType } from '../types';

const ImageEditing: React.FC = () => {
  const { addAsset } = useData();
  const [prompt, setPrompt] = useState<string>('Add a retro, vintage filter to the image.');
  const [originalImage, setOriginalImage] = useState<{ file: File, url: string, base64: string, mimeType: string } | null>(null);
  const [editedImage, setEditedImage] = useState<{ url: string; data: string; mimeType: string; } | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }
    const base64 = await fileToBase64(file);
    setOriginalImage({
      file: file,
      url: URL.createObjectURL(file),
      base64: base64,
      mimeType: file.type,
    });
    setEditedImage(null);
    setIsSaved(false);
    setError(null);
  };

  const handleSubmit = async () => {
    if (!prompt || !originalImage) {
      setError('Please upload an image and provide an editing prompt.');
      return;
    }
    setLoading(true);
    setError(null);
    setEditedImage(null);
    setIsSaved(false);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { data: originalImage.base64, mimeType: originalImage.mimeType } },
            { text: prompt },
          ],
        },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const mimeType = part.inlineData.mimeType;
          const data = `data:${mimeType};base64,${part.inlineData.data}`;
          setEditedImage({
            url: data,
            data: data,
            mimeType: mimeType,
          });
          break;
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = () => {
    if (!editedImage) return;
    addAsset({
      name: `Edited: ${originalImage?.file.name || 'image'}`,
      type: AssetType.Image,
      data: editedImage.data,
      mimeType: editedImage.mimeType,
    });
    setIsSaved(true);
  };

  return (
    <Card title="Enhance Images with AI Editing">
      <div className="space-y-4">
        <p className="text-gray-400">Upload an image and describe the changes you want to make. Perfect for quick adjustments or creative enhancements.</p>
        
        <FileInput onFileSelect={handleFileSelect} accept="image/*">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
          {originalImage ? `Selected: ${originalImage.file.name}` : 'Click to Upload an Image'}
        </FileInput>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Remove the person in the background"
          className="w-full p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"
          disabled={loading}
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !originalImage}
          className="w-full px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Editing...' : 'Apply Edit'}
        </button>

        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="w-full aspect-video bg-gray-900 rounded-lg flex flex-col items-center justify-center border border-gray-700 p-2">
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Original</h3>
            {originalImage ? (
              <img src={originalImage.url} alt="Original" className="object-contain max-w-full max-h-full rounded-md" />
            ) : (
              <p className="text-gray-500 text-xs">Upload an image to start</p>
            )}
          </div>
          <div className="w-full aspect-video bg-gray-900 rounded-lg flex flex-col items-center justify-center border border-gray-700 p-2">
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Edited</h3>
            {loading ? (
              <Spinner />
            ) : editedImage ? (
              <img src={editedImage.url} alt="Edited" className="object-contain max-w-full max-h-full rounded-md" />
            ) : (
              <p className="text-gray-500 text-xs">Your edited image will appear here</p>
            )}
          </div>
        </div>
         {editedImage && (
            <button
                onClick={handleSaveToLibrary}
                disabled={isSaved}
                className="w-full px-4 py-2 font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
            >
                {isSaved ? '✓ Saved to Asset Library' : 'Save to Asset Library'}
            </button>
        )}
      </div>
    </Card>
  );
};

export default ImageEditing;
