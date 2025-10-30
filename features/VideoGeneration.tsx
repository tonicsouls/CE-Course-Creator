
import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { fileToBase64 } from '../utils/fileUtils';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import FileInput from '../components/FileInput';
import { useData } from '../data/DataContext';
import { AssetType } from '../types';

// FIX: The global declaration for 'window.aistudio' was removed to resolve a conflict.
// The TypeScript error indicated that 'aistudio' is already declared elsewhere in the project,
// making this declaration redundant and causing a compilation error.

const loadingMessages = [
  "Warming up the digital film crew...",
  "Storyboarding your vision...",
  "Adjusting the virtual cameras...",
  "Rendering the first few frames...",
  "Applying special effects...",
  "Finalizing the soundtrack...",
  "This might take a minute or two, great things take time!",
];

const VideoGeneration: React.FC = () => {
  const { addAsset } = useData();
  const [prompt, setPrompt] = useState<string>('A neon hologram of a cat driving a sports car at top speed through a futuristic city.');
  const [startImage, setStartImage] = useState<{ file: File, base64: string, mimeType: string } | null>(null);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isKeyReady, setIsKeyReady] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  
  const checkApiKey = useCallback(async () => {
    if (window.aistudio) {
        try {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setIsKeyReady(hasKey);
        } catch (e) {
            console.error("Error checking for API key:", e);
            setIsKeyReady(false);
        }
    } else {
        // aistudio might not be available in all environments
        setIsKeyReady(false); 
    }
  }, []);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);

  useEffect(() => {
    let interval: number;
    if (loading) {
      interval = window.setInterval(() => {
        setLoadingMessage(prev => {
          const currentIndex = loadingMessages.indexOf(prev);
          const nextIndex = (currentIndex + 1) % loadingMessages.length;
          return loadingMessages[nextIndex];
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleSelectKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      // Optimistically assume key is selected to avoid race condition
      setIsKeyReady(true);
    } catch (e) {
      setError("Failed to open API key selection. Please try again.");
      console.error(e);
    }
  };

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file for the starting frame.');
      return;
    }
    const base64 = await fileToBase64(file);
    setStartImage({
      file: file,
      base64: base64,
      mimeType: file.type,
    });
    setError(null);
  };
  
  const handleSubmit = async () => {
    if (!prompt) {
      setError('Please enter a prompt.');
      return;
    }
    setLoading(true);
    setError(null);
    setVideoUrl(null);
    setIsSaved(false);
    setLoadingMessage(loadingMessages[0]);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        ...(startImage && { image: { imageBytes: startImage.base64, mimeType: startImage.mimeType } }),
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: aspectRatio,
        }
      });
      
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }
      
      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await videoResponse.blob();
        setVideoUrl(URL.createObjectURL(blob));
      } else {
        throw new Error('Video generation completed, but no download link was found.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      if (errorMessage.includes("Requested entity was not found.")) {
          setError("API Key is invalid or not found. Please select a valid key.");
          setIsKeyReady(false);
      } else {
          setError(errorMessage);
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = () => {
    if (!videoUrl) return;
    addAsset({
        name: `Video: ${prompt.substring(0, 40)}...`,
        type: AssetType.Video,
        data: videoUrl, // This is a blob URL, temporary but works for demo
        mimeType: 'video/mp4',
    });
    setIsSaved(true);
  };

  if (!isKeyReady) {
    return (
        <Card title="Video Generation with Veo">
            <div className="text-center space-y-4 p-4">
                <h3 className="text-lg font-semibold text-gray-200">API Key Required</h3>
                <p className="text-gray-400">
                    Video generation with Veo requires a project-linked API key. Please select your key to continue.
                </p>
                <p className="text-xs text-gray-500">
                    For information on billing, please visit <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Google AI billing documentation</a>.
                </p>
                <button
                    onClick={handleSelectKey}
                    className="px-6 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary transition-colors"
                >
                    Select API Key
                </button>
                {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>
        </Card>
    );
  }

  return (
    <Card title="Generate Short Videos with Veo">
      <div className="space-y-4">
        <p className="text-gray-400">Create short, engaging video clips for lessons from a text description. You can also provide a starting image.</p>
        
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., A 10-second animation showing proper hand-washing technique"
          className="w-full h-24 p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"
          disabled={loading}
        />
        
        <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
                <FileInput onFileSelect={handleFileSelect} accept="image/*">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-gray-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" /></svg>
                    {startImage ? `Using: ${startImage.file.name}` : 'Upload Optional Start Image'}
                </FileInput>
            </div>
            <div className="flex-1">
                <select 
                    value={aspectRatio} 
                    onChange={(e) => setAspectRatio(e.target.value as '16:9' | '9:16')}
                    className="w-full h-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:ring-2 focus:ring-brand-primary focus:outline-none"
                    disabled={loading}
                >
                    <option value="16:9">16:9 (Landscape)</option>
                    <option value="9:16">9:16 (Portrait)</option>
                </select>
            </div>
        </div>
        
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Generating Video...' : 'Generate Video'}
        </button>

        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        
        <div className={`mt-4 w-full bg-gray-900 rounded-lg flex items-center justify-center border border-gray-700 ${aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[9/16] max-h-[60vh] mx-auto w-auto'}`}>
          {loading ? (
            <div className="text-center">
              <Spinner />
              <p className="mt-4 text-gray-400">{loadingMessage}</p>
            </div>
          ) : videoUrl ? (
            <video src={videoUrl} controls autoPlay loop className="object-contain w-full h-full rounded-lg" />
          ) : (
            <p className="text-gray-500">Your generated video will appear here</p>
          )}
        </div>

        {videoUrl && (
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

export default VideoGeneration;
