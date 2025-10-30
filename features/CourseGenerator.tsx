
import React, { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import { useData } from '../data/DataContext';
import { CourseStructureFromAI } from '../types';

interface CourseGeneratorProps {
  onCourseCreated: (courseId: string) => void;
}

const CourseGenerator: React.FC<CourseGeneratorProps> = ({ onCourseCreated }) => {
  const { createCourseFromStructure } = useData();
  const [documentText, setDocumentText] = useState('');
  const [courseTitle, setCourseTitle] = useState('TDLR Proficiency Blueprint');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const courseSchema = {
    type: Type.OBJECT,
    properties: {
      description: { type: Type.STRING, description: 'A brief, one-sentence summary of the entire course.' },
      modules: {
        type: Type.ARRAY,
        description: 'The list of modules in the course.',
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'The title of the module.' },
            subjects: {
              type: Type.ARRAY,
              description: 'The list of subjects (lessons) within the module.',
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'The title of the subject or lesson.' },
                  focuses: {
                    type: Type.ARRAY,
                    description: 'The list of focus points (detailed content) within the subject.',
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING, description: 'The title or key objective of the focus point.' },
                        content: { type: Type.STRING, description: 'The detailed text content for this focus point.' }
                      },
                      required: ['title', 'content'],
                    }
                  }
                },
                required: ['title', 'focuses'],
              }
            }
          },
          required: ['title', 'subjects'],
        }
      }
    },
    required: ['description', 'modules'],
  };

  const handleGenerate = async () => {
    if (!documentText.trim() || !courseTitle.trim()) {
      setError('Please provide a course title and the document content.');
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: documentText,
        config: {
          systemInstruction: "You are an expert curriculum designer. The provided document is a lesson plan that contains multiple draft versions of the same modules. Your task is to analyze the entire document, identify the unique modules (e.g., 'Module I', 'Module II'), and for each unique module, find the most detailed and complete version presented in the text. Consolidate your findings into a single, final course structure. Extract the title for each module, its subjects (lessons), and its focus points (detailed content with titles). Return the result as a single JSON object matching the provided schema.",
          responseMimeType: 'application/json',
          responseSchema: courseSchema,
        },
      });

      const jsonString = response.text.trim();
      const courseStructure: CourseStructureFromAI = JSON.parse(jsonString);
      
      const newCourse = createCourseFromStructure(courseTitle, courseStructure);
      onCourseCreated(newCourse.id);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred while generating the course.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Generate Course from Document">
      <div className="space-y-4">
        <p className="text-gray-400">
          Paste your complete course outline or document below. The AI will analyze the content, structure it into modules, subjects, and focuses, and create all the necessary text assets for you.
        </p>

        <div>
            <label htmlFor="courseTitle" className="block text-sm font-medium text-gray-300 mb-1">Course Title</label>
            <input
                id="courseTitle"
                type="text"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="Enter the title for your new course"
                className="w-full p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"
                disabled={loading}
            />
        </div>

        <div>
            <label htmlFor="documentText" className="block text-sm font-medium text-gray-300 mb-1">Course Document</label>
            <textarea
                id="documentText"
                value={documentText}
                onChange={(e) => setDocumentText(e.target.value)}
                placeholder="Paste your course content here..."
                className="w-full h-64 p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none font-mono text-sm"
                disabled={loading}
            />
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {loading ? <><Spinner size="sm" /> Generating Course...</> : 'Generate Course Structure'}
        </button>

        {error && <p className="text-red-400 text-sm mt-2 bg-red-900/50 p-3 rounded-md">{error}</p>}
      </div>
    </Card>
  );
};

export default CourseGenerator;