
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { decode, decodeAudioData } from '../utils/audioUtils';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import { useData } from '../data/DataContext';
import { AssetType } from '../types';

const TextToSpeech: React.FC = () => {
  const { generationContext, clearGenerationContext, addAsset } = useData();
  const [text, setText] = useState<string>('Hello! Welcome to your first lesson. Today, we will learn about the importance of sanitation in the cosmetology industry.');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [generatedAudio, setGeneratedAudio] = useState<{ data: string, mimeType: string } | null>(null);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    if (generationContext?.text) {
      setText(generationContext.text);
      clearGenerationContext();
    }
  }, [generationContext, clearGenerationContext]);

  const stopPlayback = useCallback(() => {
    if (audioSourceRef.current) {
      audioSourceRef.current.stop();
      audioSourceRef.current.disconnect();
      audioSourceRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const handleSubmit = async () => {
    if (!text) {
      setError('Please enter some text to generate speech.');
      return;
    }
    setLoading(true);
    setError(null);
    stopPlayback();
    setGeneratedAudio(null);
    setIsSaved(false);

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const audioContext = audioContextRef.current;
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        throw new Error('No audio data received from API.');
      }
      
      const mimeType = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.mimeType || 'audio/mpeg';
      const dataUri = `data:${mimeType};base64,${base64Audio}`;
      setGeneratedAudio({ data: dataUri, mimeType });

      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        audioContext,
        24000,
        1,
      );
      
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.onended = () => {
        setIsPlaying(false);
        audioSourceRef.current = null;
      };
      source.start();
      audioSourceRef.current = source;
      setIsPlaying(true);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = () => {
    if (!generatedAudio) return;
    addAsset({
        name: `Audio: ${text.substring(0, 40)}...`,
        type: AssetType.Audio,
        data: generatedAudio.data,
        mimeType: generatedAudio.mimeType,
    });
    setIsSaved(true);
  };

  return (
    <Card title="Generate Audio for Lessons (TTS)">
      <div className="space-y-4">
        <p className="text-gray-400">
          Convert any text-based lesson into natural-sounding speech. This powers the "Read it to me" accessibility feature for learners.
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter text to convert to speech..."
          className="w-full h-32 p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"
          disabled={loading || isPlaying}
        />
        <button
          onClick={isPlaying ? stopPlayback : handleSubmit}
          disabled={loading}
          className="w-full px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? <Spinner size="sm" /> : isPlaying ? 'Stop Playback' : 'Generate & Play Audio'}
        </button>
        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}

        {generatedAudio && (
            <button
                onClick={handleSaveToLibrary}
                disabled={isSaved}
                className="w-full px-4 py-2 font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
            >
                {isSaved ? '✓ Saved to Asset Library' : 'Save Audio to Asset Library'}
            </button>
        )}
      </div>
    </Card>
  );
};

export default TextToSpeech;
