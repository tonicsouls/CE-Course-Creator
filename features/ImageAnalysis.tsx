
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { fileToBase64 } from '../utils/fileUtils';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import FileInput from '../components/FileInput';

const ImageAnalysis: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Describe this image in detail. Are there any accessibility issues to consider for a visually impaired learner?');
  const [image, setImage] = useState<{ file: File, url: string, base64: string, mimeType: string } | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }
    const base64 = await fileToBase64(file);
    setImage({
      file: file,
      url: URL.createObjectURL(file),
      base64: base64,
      mimeType: file.type,
    });
    setAnalysis(null);
    setError(null);
  };

  const handleSubmit = async () => {
    if (!prompt || !image) {
      setError('Please upload an image and provide a prompt.');
      return;
    }
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            { inlineData: { data: image.base64, mimeType: image.mimeType } },
            { text: prompt },
          ],
        },
      });
      setAnalysis(response.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Analyze Course Images">
      <div className="space-y-4">
        <p className="text-gray-400">Upload an image from your course content and ask the AI to analyze it for context, tagging suggestions, or accessibility improvements.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
                <FileInput onFileSelect={handleFileSelect} accept="image/*">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    {image ? `Selected: ${image.file.name}` : 'Click to Upload Image'}
                </FileInput>
                <div className="w-full aspect-video bg-gray-900 rounded-lg flex items-center justify-center border border-gray-700 p-2">
                    {image ? (
                    <img src={image.url} alt="For analysis" className="object-contain max-w-full max-h-full rounded-md" />
                    ) : (
                    <p className="text-gray-500 text-xs">Image preview</p>
                    )}
                </div>
            </div>

            <div className="space-y-4">
                <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask something about the image..."
                className="w-full h-24 p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"
                disabled={loading}
                />
                <button
                    onClick={handleSubmit}
                    disabled={loading || !image}
                    className="w-full px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                    >
                    {loading ? 'Analyzing...' : 'Analyze Image'}
                </button>
            </div>
        </div>

        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        
        <div className="mt-4 p-4 bg-gray-900 rounded-lg min-h-[150px] border border-gray-700">
            <h3 className="font-semibold text-gray-400 mb-2">Analysis Result:</h3>
            {loading ? (
                <div className="flex justify-center items-center h-full"><Spinner /></div>
            ) : analysis ? (
                <p className="text-gray-300 whitespace-pre-wrap">{analysis}</p>
            ) : (
                <p className="text-gray-500">Analysis will appear here.</p>
            )}
        </div>
      </div>
    </Card>
  );
};

export default ImageAnalysis;
