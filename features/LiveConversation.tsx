
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createPcmBlob, decode, decodeAudioData } from '../utils/audioUtils';
import Card from '../components/Card';

type LiveSession = Awaited<ReturnType<GoogleGenAI['live']['connect']>>;

const LiveConversation: React.FC = () => {
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [status, setStatus] = useState('Idle. Press Start to begin.');
  const [error, setError] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<{ user: string, model: string }>({ user: '', model: '' });

  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const transcriptionRef = useRef<{ user: string; model: string }>({ user: '', model: '' });

  const stopSession = useCallback(() => {
    if (sessionPromiseRef.current) {
        sessionPromiseRef.current.then(session => session.close());
        sessionPromiseRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
        inputAudioContextRef.current.close();
        inputAudioContextRef.current = null;
    }
     if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
        outputAudioContextRef.current.close();
        outputAudioContextRef.current = null;
    }
    for (const source of audioSourcesRef.current.values()) {
        source.stop();
    }
    audioSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsSessionActive(false);
    setStatus('Session ended. Press Start to begin again.');
  }, []);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
        stopSession();
    };
  }, [stopSession]);


  const startSession = async () => {
    if (isSessionActive) return;

    setIsSessionActive(true);
    setError(null);
    setStatus('Requesting microphone access...');
    setTranscription({ user: '', model: '' });
    transcriptionRef.current = { user: '', model: '' };

    try {
      mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStatus('Connecting to Gemini...');

      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      nextStartTimeRef.current = 0;
      audioSourcesRef.current.clear();

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setStatus('Connection open. Start speaking!');
            const inputAudioContext = inputAudioContextRef.current;
            const mediaStream = mediaStreamRef.current;
            if(!inputAudioContext || !mediaStream) return;
            
            const source = inputAudioContext.createMediaStreamSource(mediaStream);
            scriptProcessorRef.current = inputAudioContext.createScriptProcessor(4096, 1, 1);
            
            scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              if (sessionPromiseRef.current) {
                sessionPromiseRef.current.then((session) => {
                  session.sendRealtimeInput({ media: pcmBlob });
                });
              }
            };
            source.connect(scriptProcessorRef.current);
            scriptProcessorRef.current.connect(inputAudioContext.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              transcriptionRef.current.user += message.serverContent.inputTranscription.text;
              setTranscription({ ...transcriptionRef.current });
            }
            if (message.serverContent?.outputTranscription) {
              transcriptionRef.current.model += message.serverContent.outputTranscription.text;
              setTranscription({ ...transcriptionRef.current });
            }
            if(message.serverContent?.turnComplete) {
                transcriptionRef.current = { user: '', model: '' };
            }

            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            const outputAudioContext = outputAudioContextRef.current;
            if (base64Audio && outputAudioContext) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
              const source = outputAudioContext.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputAudioContext.destination);
              source.addEventListener('ended', () => {
                audioSourcesRef.current.delete(source);
              });
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              audioSourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
                for (const source of audioSourcesRef.current.values()) {
                    source.stop();
                    audioSourcesRef.current.delete(source);
                }
                nextStartTimeRef.current = 0;
            }
          },
          onerror: (e: ErrorEvent) => {
            setError(`An error occurred: ${e.message}`);
            console.error(e);
            stopSession();
          },
          onclose: (e: CloseEvent) => {
            stopSession();
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: 'You are a friendly and helpful customer support agent for a learning platform.',
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
      setIsSessionActive(false);
      setStatus('Failed to start session.');
    }
  };

  return (
    <Card title="Live Conversation with Gemini">
      <div className="space-y-4 text-center">
        <p className="text-gray-400">
          Have a real-time voice conversation with the AI. Ask questions, get support, or practice concepts out loud.
        </p>
        <div className="p-4 bg-gray-900 rounded-lg min-h-[120px] flex flex-col justify-center">
          <p className="font-mono text-lg text-gray-300">{status}</p>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        </div>

        <div className="p-4 bg-gray-900 rounded-lg min-h-[150px] text-left">
            <h4 className="font-semibold text-gray-400 mb-2">Live Transcription:</h4>
            <p><span className="font-bold text-blue-400">You:</span> {transcription.user}</p>
            <p><span className="font-bold text-purple-400">AI:</span> {transcription.model}</p>
        </div>

        <button
          onClick={isSessionActive ? stopSession : startSession}
          className={`w-full px-4 py-3 font-semibold text-white rounded-md transition-colors ${isSessionActive ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-primary hover:bg-brand-secondary'}`}
        >
          {isSessionActive ? 'Stop Session' : 'Start Session'}
        </button>
      </div>
    </Card>
  );
};

export default LiveConversation;
