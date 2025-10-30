
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import Card from '../components/Card';
import Spinner from '../components/Spinner';

const QuickResponse: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Explain the concept of pH balance in cosmetology in one sentence.');
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
        setError('Please enter a prompt.');
        return;
    }
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const result = await ai.models.generateContent({
        // FIX: Use 'gemini-flash-lite-latest' model as per guidelines for gemini lite/flash lite.
        model: 'gemini-flash-lite-latest',
        contents: prompt,
      });
      setResponse(result.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Quick Response Q&A">
      <div className="space-y-4">
        <p className="text-gray-400">
          Get lightning-fast answers to simple questions. Powered by Gemini Flash Lite for low-latency responses, perfect for defining terms or explaining simple concepts.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., What is a catalyst?"
            className="w-full h-24 p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Thinking...' : 'Get Fast Answer'}
          </button>
        </form>

        {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        
        <div className="mt-4 p-4 bg-gray-900 rounded-lg min-h-[150px] border border-gray-700">
            <h3 className="font-semibold text-gray-400 mb-2">Response:</h3>
            {loading ? (
                <div className="flex justify-center items-center h-full"><Spinner /></div>
            ) : response ? (
                <p className="text-gray-300 whitespace-pre-wrap">{response}</p>
            ) : (
                <p className="text-gray-500">The AI's response will appear here.</p>
            )}
        </div>
      </div>
    </Card>
  );
};

export default QuickResponse;
