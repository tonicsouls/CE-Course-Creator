
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import { useData } from '../data/DataContext';
import { AssetType } from '../types';

const ImageGeneration: React.FC = () => {
  const { generationContext, clearGenerationContext, addAsset } = useData();
  const [prompt, setPrompt] = useState<string>('A vibrant, detailed illustration of a futuristic classroom with holographic displays and diverse students.');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<{ url: string; data: string; mimeType: string } | null>(null);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  useEffect(() => {
    if (generationContext?.prompt) {
      setPrompt(generationContext.prompt);
      clearGenerationContext();
    }
  }, [generationContext, clearGenerationContext]);

  const handleSubmit = async () => {
    if (!prompt) {
      setError('Please enter a prompt.');
      return;
    }
    setLoading(true);
    setError(null);
    setGeneratedImage(null);
    setIsSaved(false);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '16:9',
        },
      });
      
      const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
      const mimeType = 'image/jpeg';
      setGeneratedImage({
        url: `data:${mimeType};base64,${base64ImageBytes}`,
        data: `data:${mimeType};base64,${base64ImageBytes}`,
        mimeType: mimeType,
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = () => {
    if (!generatedImage) return;
    addAsset({
      name: prompt.substring(0, 50) + '...',
      type: AssetType.Image,
      data: generatedImage.data,
      mimeType: generatedImage.mimeType,
    });
    setIsSaved(true);
  };

  return (
    <Card title="Generate Course Images with Imagen">
      <div className="space-y-4">
        <p className="text-gray-400">
          Create compelling visuals for your course materials. Describe the image you want, and AI will generate it for you.
        </p>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., A diagram showing the layers of the skin"
          className="w-full h-24 p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"
          disabled={loading}
        />
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Generating...' : 'Generate Image'}
        </button>
        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        <div className="mt-4 w-full aspect-video bg-gray-900 rounded-lg flex items-center justify-center border border-gray-700">
          {loading ? (
            <Spinner />
          ) : generatedImage ? (
            <img src={generatedImage.url} alt="Generated content" className="object-contain w-full h-full rounded-lg" />
          ) : (
            <p className="text-gray-500">Your generated image will appear here</p>
          )}
        </div>
        {generatedImage && (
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

export default ImageGeneration;
