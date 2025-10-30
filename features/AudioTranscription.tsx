
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import { useData } from '../data/DataContext';
import { AssetType } from '../types';

const AudioTranscription: React.FC = () => {
  const { addAsset } = useData();
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleStartRecording = async () => {
    setTranscription(null);
    setError(null);
    setIsSaved(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = handleStopRecording;
      audioChunksRef.current = [];
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      setError('Microphone access was denied. Please allow access to use this feature.');
      console.error(err);
    }
  };

  const handleStopRecording = async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
        // Stop all media tracks to release the microphone
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setIsRecording(false);
    setLoading(true);

    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    if (audioBlob.size === 0) {
        setLoading(false);
        setError("No audio was recorded.");
        return;
    }

    try {
        const base64Audio = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = (error) => reject(error);
        });

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
            parts: [
                { inlineData: { data: base64Audio, mimeType: 'audio/webm' } },
                { text: 'Transcribe this audio recording.' },
            ],
            },
        });

        setTranscription(response.text);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred during transcription.');
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
        handleStopRecording();
    } else {
        handleStartRecording();
    }
  };

  const handleSaveToLibrary = () => {
    if (!transcription) return;
    addAsset({
      name: `Transcription: ${transcription.substring(0, 30)}...`,
      type: AssetType.Text,
      data: transcription,
    });
    setIsSaved(true);
  };

  return (
    <Card title="Transcribe Audio Lectures">
      <div className="space-y-4 text-center">
        <p className="text-gray-400">
          Record a short lecture or voice note. The AI will transcribe it into text, which can then be used to create lesson content or summaries.
        </p>
        
        <button
          onClick={toggleRecording}
          disabled={loading}
          className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${isRecording ? 'bg-red-500/20' : 'bg-brand-primary/20'} mx-auto`}
        >
          <div className={`w-20 h-20 rounded-full flex items-center justify-center ${isRecording ? 'bg-red-500' : 'bg-brand-primary'}`}>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm5 10v2a1 1 0 11-2 0v-2a5 5 0 01-5-5H3a1 1 0 110-2h2a5 5 0 015 5v2zm-2.293-6.293a1 1 0 011.414 0l.001.001.001.001L12 8l1.293-1.293a1 1 0 111.414 1.414L13.414 8l1.293 1.293a1 1 0 01-1.414 1.414L12 9.414l-1.293 1.293a1 1 0 01-1.414-1.414L10.586 8 9.293 6.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </div>
        </button>
        <p className="text-lg font-semibold">{isRecording ? 'Recording...' : (loading ? 'Transcribing...' : 'Tap to Record')}</p>

        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

        <div className="mt-4 p-4 bg-gray-900 rounded-lg min-h-[150px] border border-gray-700 text-left">
            <h3 className="font-semibold text-gray-400 mb-2">Transcription:</h3>
            {loading ? (
                <div className="flex justify-center items-center h-full"><Spinner /></div>
            ) : transcription ? (
                <p className="text-gray-300 whitespace-pre-wrap">{transcription}</p>
            ) : (
                <p className="text-gray-500">Your transcribed text will appear here.</p>
            )}
        </div>

        {transcription && (
            <button
                onClick={handleSaveToLibrary}
                disabled={isSaved}
                className="w-full px-4 py-2 font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
            >
                {isSaved ? '✓ Saved to Asset Library' : 'Save Transcription to Asset Library'}
            </button>
        )}
      </div>
    </Card>
  );
};

export default AudioTranscription;
