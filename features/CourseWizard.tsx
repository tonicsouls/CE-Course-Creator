
import React, { useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { useData } from '../data/DataContext';
import { AssetType } from '../types';
import { fileToText } from '../utils/fileUtils';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import FileInput from '../components/FileInput';

interface CourseWizardProps {
  onCourseCreated: (courseId: string) => void;
  onCancel: () => void;
}

const CourseWizard: React.FC<CourseWizardProps> = ({ onCourseCreated, onCancel }) => {
  const { addAsset, createCourse } = useData();

  const [step, setStep] = useState(1);
  const [courseTitle, setCourseTitle] = useState('');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceDocument, setSourceDocument] = useState<{id: string, content: string} | null>(null);
  const [suggestedModules, setSuggestedModules] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progressMessage, setProgressMessage] = useState('');

  const moduleSuggestionSchema = {
    type: Type.OBJECT,
    properties: {
        module_titles: {
            type: Type.ARRAY,
            description: "A list of suggested high-level module titles based on the document's main sections.",
            items: { type: Type.STRING }
        }
    },
    required: ['module_titles']
  };

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('text/')) {
        setError('Please upload a text-based file (.txt, .md).');
        return;
    }
    setSourceFile(file);
    setError(null);
  };
  
  const handleAnalyzeDocument = async () => {
    if (!sourceFile || !courseTitle.trim()) {
      setError('Please provide a course title and upload a source document.');
      return;
    }
    setLoading(true);
    setError(null);
    setProgressMessage('Saving source document...');
    
    try {
        const fileContent = await fileToText(sourceFile);
        const newAsset = addAsset({
            name: sourceFile.name,
            type: AssetType.SourceDocument,
            data: fileContent,
            mimeType: sourceFile.type,
        });
        setSourceDocument({ id: newAsset.id, content: fileContent });
        
        setProgressMessage('Analyzing document to suggest modules...');
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: fileContent,
            config: {
                systemInstruction: "You are a curriculum designer. Analyze the provided document and identify the main sections or topics that could serve as high-level course modules. Suggest up to 5 module titles. Return a JSON object with a 'module_titles' array.",
                responseMimeType: 'application/json',
                responseSchema: moduleSuggestionSchema,
            },
        });
        const result = JSON.parse(response.text);
        setSuggestedModules(result.module_titles || []);
        setStep(2);

    } catch(err) {
        setError(err instanceof Error ? err.message : 'Failed to analyze document.');
        console.error(err);
    } finally {
        setLoading(false);
        setProgressMessage('');
    }
  };

  const handleModuleTitleChange = (index: number, value: string) => {
    const newTitles = [...suggestedModules];
    newTitles[index] = value;
    setSuggestedModules(newTitles);
  };

  const handleFinishStructure = () => {
    if (!sourceDocument) return;
    // For now, this just creates a placeholder course.
    // The next implementation step will build out the modules.
    const newCourse = createCourse(courseTitle, `A course based on ${sourceFile?.name}`, sourceDocument.id);
    // TODO: Go to Step 3 for module-by-module generation
    // For now, we go to the editor
    onCourseCreated(newCourse.id);
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <h3 className="text-2xl font-bold text-gray-100 mb-2">Guided Course Builder</h3>
            <p className="text-gray-400 mb-6">Let's start by defining your course and providing its source material.</p>
            <div className="space-y-4">
              <input type="text" value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} placeholder="Course Title" className="w-full p-3 bg-gray-900 border-2 border-gray-700 rounded-md focus:border-brand-primary focus:outline-none" />
               <FileInput onFileSelect={handleFileSelect} accept=".txt,.md">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M12 15l-4-4m0 0l4-4m-4 4h12" /></svg>
                 {sourceFile ? `Selected: ${sourceFile.name}` : 'Upload Source Document (.txt, .md)'}
               </FileInput>
            </div>
            {loading && <p className="text-sm text-brand-primary animate-pulse text-center mt-4">{progressMessage}</p>}
            <div className="flex justify-between items-center mt-6">
                <button onClick={onCancel} className="px-4 py-2 text-gray-300">Cancel</button>
                <button onClick={handleAnalyzeDocument} disabled={loading || !courseTitle || !sourceFile} className="px-6 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600">
                    {loading ? <Spinner size="sm"/> : 'Analyze & Suggest Structure'}
                </button>
            </div>
          </>
        );
      case 2:
        return (
           <>
            <h3 className="text-2xl font-bold text-gray-100 mb-2">Step 2: Define Course Structure</h3>
            <p className="text-gray-400 mb-6">The AI has suggested the following modules. Review and edit them as needed.</p>
            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                {suggestedModules.map((title, index) => (
                    <input 
                        key={index} 
                        type="text" 
                        value={title}
                        onChange={e => handleModuleTitleChange(index, e.target.value)}
                        className="w-full p-2 bg-gray-800 border-2 border-gray-700 rounded-md focus:border-brand-accent-vibrant focus:outline-none"
                    />
                ))}
            </div>
             <div className="flex justify-between items-center mt-6">
                <button onClick={() => setStep(1)} className="px-4 py-2 text-gray-300">Back</button>
                <button onClick={handleFinishStructure} disabled={loading} className="px-6 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600">
                    {loading ? 'Saving...' : "Next: Build Modules"}
                </button>
            </div>
           </>
        );
      default:
        return null;
    }
  };

  return (
    <Card title="AI Course Creation Wizard">
        <div className="relative">
            {renderStep()}
            {error && <p className="text-red-400 text-sm mt-4 bg-red-900/50 p-3 rounded-md">{error}</p>}
        </div>
    </Card>
  );
};

export default CourseWizard;