
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { blobToBase64 } from '../utils/fileUtils';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import FileInput from '../components/FileInput';

const VideoAnalysis: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Based on this frame, what is the key moment being shown? Generate a summary and suggest some flashcard questions.');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [frame, setFrame] = useState<{ url: string, base64: string, mimeType: string } | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('Upload a video to begin analysis.');

  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith('video/')) {
      setError('Please select a video file.');
      return;
    }
    setVideoFile(file);
    setFrame(null);
    setAnalysis(null);
    setError(null);
    setStatus('Extracting a frame from the video...');

    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = URL.createObjectURL(file);
    
    video.onloadeddata = () => {
      // Seek to the middle of the video
      video.currentTime = video.duration / 2;
    };

    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setError('Could not get canvas context.');
        return;
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(async (blob) => {
        if (blob) {
          const base64 = await blobToBase64(blob);
          setFrame({
            url: URL.createObjectURL(blob),
            base64: base64,
            mimeType: 'image/jpeg',
          });
          setStatus('Frame extracted. Ready to analyze.');
        }
      }, 'image/jpeg');
    };

    video.onerror = () => {
        setError('Failed to load video file.');
        setStatus('Error loading video.');
    }
  };

  const handleSubmit = async () => {
    if (!prompt || !frame) {
      setError('Please ensure a video is processed and a prompt is provided.');
      return;
    }
    setLoading(true);
    setError(null);
    setAnalysis(null);
    setStatus('Analyzing with Gemini 2.5 Pro...');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: {
          parts: [
            { inlineData: { data: frame.base64, mimeType: frame.mimeType } },
            { text: prompt },
          ],
        },
      });
      setAnalysis(response.text);
      setStatus('Analysis complete.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setStatus('An error occurred during analysis.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Analyze Lecture Videos">
      <div className="space-y-4">
        <p className="text-gray-400">Upload a video lecture. The AI will analyze a key frame to identify topics, generate summaries, or suggest quiz questions.</p>
        
        <FileInput onFileSelect={handleFileSelect} accept="video/*">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
            {videoFile ? `Selected: ${videoFile.name}` : 'Upload Video File'}
        </FileInput>
        
        <div className="p-2 bg-gray-900 rounded-lg text-center text-sm text-gray-400">
            {status}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="w-full aspect-video bg-gray-900 rounded-lg flex items-center justify-center border border-gray-700 p-2">
                {frame ? (
                <img src={frame.url} alt="Extracted frame" className="object-contain max-w-full max-h-full rounded-md" />
                ) : (
                <p className="text-gray-500 text-xs">Video frame will appear here</p>
                )}
            </div>
            <div className="space-y-4">
                <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask something about the video frame..."
                className="w-full h-32 p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"
                disabled={loading}
                />
                <button
                    onClick={handleSubmit}
                    disabled={loading || !frame}
                    className="w-full px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                    >
                    {loading ? 'Analyzing...' : 'Analyze Video Frame'}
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
                <p className="text-gray-500">Analysis of the video frame will appear here.</p>
            )}
        </div>
      </div>
    </Card>
  );
};

export default VideoAnalysis;
