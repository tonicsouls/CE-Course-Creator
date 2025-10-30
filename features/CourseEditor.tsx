import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { useData } from '../data/DataContext';
import { Asset, AssetType, Course, Feature } from '../types';
import Spinner from '../components/Spinner';

interface CourseEditorProps {
  courseId: string;
  onBack: () => void;
}

const AssetCard: React.FC<{asset: Asset, onAddToFocus: () => void, addDisabled: boolean}> = ({ asset, onAddToFocus, addDisabled }) => {
    const renderAssetPreview = () => {
        switch(asset.type) {
            case AssetType.Image:
                return <img src={asset.data} alt={asset.name} className="w-full h-20 object-cover rounded-t-md" />;
            case AssetType.Video:
                return <div className="w-full h-20 bg-black flex items-center justify-center rounded-t-md"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" viewBox="0 0 20 20" fill="currentColor"><path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 001.553.832l3-2a1 1 0 000-1.664l-3-2z" /></svg></div>;
            case AssetType.Audio:
                return <div className="w-full h-20 bg-black flex items-center justify-center rounded-t-md"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm5 10v2a1 1 0 11-2 0v-2a5 5 0 01-5-5H3a1 1 0 110-2h2a5 5 0 015 5v2z" clipRule="evenodd" /></svg></div>;
            case AssetType.Text:
                 return <div className="w-full h-20 bg-black flex items-center justify-center rounded-t-md p-2"><p className="text-xs text-gray-400 line-clamp-4">{asset.data}</p></div>;
            case AssetType.SourceDocument:
                return <div className="w-full h-20 bg-black flex items-center justify-center rounded-t-md"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg></div>;
        }
    }
    return (
        <div className="bg-gray-800 rounded-md border border-gray-700">
            {renderAssetPreview()}
            <div className="p-2">
                <p className="text-xs font-semibold truncate text-gray-300" title={asset.name}>{asset.name}</p>
                 {asset.type !== AssetType.SourceDocument &&
                    <button 
                        onClick={onAddToFocus}
                        disabled={addDisabled}
                        className="mt-2 w-full text-xs px-2 py-1 bg-brand-primary rounded hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed">
                        Add to Focus
                    </button>
                 }
            </div>
        </div>
    )
}

const CourseEditor: React.FC<CourseEditorProps> = ({ courseId, onBack }) => {
  const { 
    getCourseById, 
    assets,
    addModule,
    addSubject,
    addFocus,
    updateAssetText,
    linkAssetToFocus,
    updateCourseTheme,
    setGenerationContext,
  } = useData();
  
  const course = getCourseById(courseId);

  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newSubjectTitle, setNewSubjectTitle] = useState('');
  const [newFocusTitle, setNewFocusTitle] = useState('');

  const [activeModuleId, setActiveModuleId] = useState<string|null>(null);
  const [activeSubjectId, setActiveSubjectId] = useState<string|null>(null);
  const [selectedFocusId, setSelectedFocusId] = useState<string|null>(null);
  
  const [suggestionLoading, setSuggestionLoading] = useState(false);

  const getAssetById = (id: string) => assets.find(a => a.id === id);
  const sourceDocument = course?.sourceDocumentId ? getAssetById(course.sourceDocumentId) : null;

  const handleAddModule = () => {
    if (!newModuleTitle.trim()) return;
    addModule(course.id, newModuleTitle);
    setNewModuleTitle('');
  };

  const handleAddSubject = (moduleId: string) => {
    if(!newSubjectTitle.trim()) return;
    addSubject(course.id, moduleId, newSubjectTitle);
    setNewSubjectTitle('');
    setActiveModuleId(null);
  }

  const handleAddFocus = async (moduleId: string, subjectId: string) => {
    if(!newFocusTitle.trim()) return;
    const module = course.modules.find(m => m.id === moduleId);
    const subject = module?.subjects.find(s => s.id === subjectId);
    if (!module || !subject) return;

    const createdFocus = await addFocus(course.id, moduleId, subjectId, newFocusTitle);
    setNewFocusTitle('');
    setActiveSubjectId(null);

    if (createdFocus && sourceDocument) {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `You are an expert educator. Write the lesson content for the focus point titled "${createdFocus.title}". This is part of the subject "${subject.title}" in the module "${module.title}" for the course "${course.title}". Use the provided source document as your primary reference for facts and details. The content should be clear, concise, and educational. Return the content as a single block of text.

            ---SOURCE DOCUMENT---
            ${sourceDocument.data}
            ---END SOURCE DOCUMENT---`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            if (createdFocus.assetIds.length > 0) {
                updateAssetText(createdFocus.assetIds[0], response.text);
            }
        } catch (err) {
            console.error("Failed to generate focus content:", err);
            if (createdFocus.assetIds.length > 0) {
                updateAssetText(createdFocus.assetIds[0], "Error: Could not generate content.");
            }
        }
    }
  }

  const handleSuggest = async (type: 'subject' | 'focus', context: { moduleId?: string, subjectId?: string }) => {
    if (!sourceDocument) return;
    setSuggestionLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let prompt = '';
      if (type === 'subject' && context.moduleId) {
          const module = course.modules.find(m => m.id === context.moduleId);
          const existingSubjects = module?.subjects.map(s => s.title).join(', ') || 'none';
          prompt = `You are a curriculum designer. Based on the course title "${course.title}", the source document, and the existing subjects in module "${module?.title}" (${existingSubjects}), suggest a title for the next logical subject. Return only the title as a string.
          ---SOURCE DOCUMENT---
          ${sourceDocument.data}
          ---END SOURCE DOCUMENT---`;
      } else if (type === 'focus' && context.moduleId && context.subjectId) {
          const module = course.modules.find(m => m.id === context.moduleId);
          const subject = module?.subjects.find(s => s.id === context.subjectId);
          const existingFocuses = subject?.focuses.map(f => f.title).join(', ') || 'none';
          prompt = `You are a curriculum designer. For the course "${course.title}", within Module "${module?.title}" and Subject "${subject?.title}", and considering the existing focuses (${existingFocuses}), suggest a title for the next logical focus point or lesson. Refer to the source document for context. Return only the title as a string.
           ---SOURCE DOCUMENT---
          ${sourceDocument.data}
          ---END SOURCE DOCUMENT---`;
      }

      const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
      const suggestedTitle = response.text.replace(/["']/g, "").trim();

      if (type === 'subject') setNewSubjectTitle(suggestedTitle);
      if (type === 'focus') setNewFocusTitle(suggestedTitle);

    } catch (err) {
        console.error(`Failed to suggest ${type}:`, err);
    } finally {
        setSuggestionLoading(false);
    }
  }

  const handleThemeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateCourseTheme(course.id, e.target.value as Course['theme']);
  };

  if (!course) {
    return <div>Course not found. <button onClick={onBack}>Go Back</button></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="text-gray-400 hover:text-white">&larr; Back to Courses</button>
        <div>
            <h2 className="text-3xl font-bold text-gray-100">{course.title}</h2>
            <p className="text-gray-400">{course.description}</p>
        </div>
      </div>
      
       <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
            <h3 className="text-lg font-semibold text-gray-200 mb-2">Course Theme</h3>
            <select
                value={course.theme}
                onChange={handleThemeChange}
                className="w-full md:w-1/3 p-2 bg-gray-800 border border-gray-600 rounded-md"
            >
                <option value="professional">Professional (Default)</option>
                <option value="vibrant">Vibrant (Girly Punk)</option>
            </select>
       </div>
      
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-1/3 lg:max-w-sm flex-shrink-0">
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 sticky top-24">
                <h3 className="text-xl font-semibold mb-4">Asset Library</h3>
                {!selectedFocusId && <p className="text-xs text-yellow-400 bg-yellow-900/50 p-2 rounded-md">Select a "Focus" to add assets.</p>}
                <div className="max-h-[60vh] overflow-y-auto grid grid-cols-2 gap-2 mt-4 pr-2">
                    {assets.filter(a => a.type !== AssetType.SourceDocument).map(asset => (
                        <AssetCard 
                            key={asset.id} 
                            asset={asset}
                            addDisabled={!selectedFocusId}
                            onAddToFocus={() => {
                                const activeModule = course.modules.find(m => m.subjects.some(s => s.focuses.some(f => f.id === selectedFocusId)));
                                const activeSubject = activeModule?.subjects.find(s => s.focuses.some(f => f.id === selectedFocusId));
                                if(activeModule && activeSubject && selectedFocusId) {
                                    linkAssetToFocus(course.id, activeModule.id, activeSubject.id, selectedFocusId, asset.id)
                                }
                            }}
                        />
                    ))}
                </div>
            </div>
        </div>

        <div className="flex-grow space-y-4">
           {course.modules.map(module => (
            <div key={module.id} className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
                <h4 className="text-lg font-bold text-gray-200">{module.title}</h4>
                <div className="space-y-3 mt-3 pl-4 border-l-2 border-gray-600">
                    {module.subjects.map(subject => (
                        <div key={subject.id} className="bg-gray-900/50 p-3 rounded-lg">
                            <h5 className="font-semibold text-gray-300">{subject.title}</h5>
                            <div className="space-y-2 mt-2 pl-4 border-l-2 border-gray-700">
                                {subject.focuses.map(focus => {
                                    const textAsset = focus.assetIds.map(getAssetById).find(a => a?.type === AssetType.Text);
                                    return (
                                    <div 
                                        key={focus.id}
                                        onClick={() => setSelectedFocusId(focus.id)}
                                        className={`p-3 rounded-lg cursor-pointer transition-colors ${selectedFocusId === focus.id ? 'bg-brand-primary/30 ring-2 ring-brand-primary' : 'bg-gray-800 hover:bg-gray-700/50'}`}
                                    >
                                        <p className="font-medium text-sm text-gray-200">{focus.title}</p>
                                        {textAsset && <p className="text-sm text-gray-400 mt-2 whitespace-pre-wrap">{textAsset.data}</p>}
                                        <div className="flex items-center gap-2 mt-3 border-t border-gray-700 pt-2">
                                            <button onClick={() => setGenerationContext({ prompt: textAsset?.data, nextFeature: Feature.ImageGeneration })} className="p-1 text-gray-400 hover:text-brand-primary" title="Generate Image from this text"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" /></svg></button>
                                            <button onClick={() => setGenerationContext({ text: textAsset?.data, nextFeature: Feature.TextToSpeech })} className="p-1 text-gray-400 hover:text-brand-primary" title="Generate Audio from this text"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm5 10v2a1 1 0 11-2 0v-2a5 5 0 01-5-5H3a1 1 0 110-2h2a5 5 0 015 5v2z" clipRule="evenodd" /></svg></button>
                                        </div>
                                    </div>
                                )})}
                                {activeSubjectId === subject.id ? (
                                     <div className="p-2 bg-gray-700/50 rounded-lg">
                                        <div className="flex gap-2 items-center">
                                            <input type="text" value={newFocusTitle} onChange={e => setNewFocusTitle(e.target.value)} placeholder="New Focus Title" className="flex-grow p-1 text-sm bg-gray-800 border border-gray-600 rounded-md"/>
                                            <button onClick={() => handleSuggest('focus', {moduleId: module.id, subjectId: subject.id})} disabled={suggestionLoading} className="p-1.5 text-xs bg-gray-600 rounded hover:bg-gray-500 disabled:opacity-50" title="Suggest Title">✨</button>
                                        </div>
                                        <div className="flex justify-end gap-2 mt-2">
                                            <button onClick={() => setActiveSubjectId(null)} className="text-xs text-gray-400">Cancel</button>
                                            <button onClick={() => handleAddFocus(module.id, subject.id)} className="px-2 py-1 text-xs text-white bg-brand-secondary rounded">Add Focus</button>
                                        </div>
                                    </div>
                                ) : (
                                    <button onClick={() => setActiveSubjectId(subject.id)} className="text-xs text-brand-primary hover:underline mt-2">+ Add Focus</button>
                                )}
                            </div>
                        </div>
                    ))}
                     {activeModuleId === module.id ? (
                         <div className="p-2 bg-gray-700/50 rounded-lg">
                            <div className="flex gap-2 items-center">
                                <input type="text" value={newSubjectTitle} onChange={e => setNewSubjectTitle(e.target.value)} placeholder="New Subject Title" className="flex-grow p-1.5 bg-gray-800 border border-gray-600 rounded-md"/>
                                <button onClick={() => handleSuggest('subject', {moduleId: module.id})} disabled={suggestionLoading} className="p-1.5 text-xs bg-gray-600 rounded hover:bg-gray-500 disabled:opacity-50" title="Suggest Title">✨</button>
                            </div>
                            <div className="flex justify-end gap-2 mt-2">
                                <button onClick={() => setActiveModuleId(null)} className="text-gray-400">Cancel</button>
                                <button onClick={() => handleAddSubject(module.id)} className="px-3 py-1 bg-brand-secondary rounded text-white">Add Subject</button>
                            </div>
                        </div>
                     ) : (
                        <button onClick={() => setActiveModuleId(module.id)} className="text-sm text-brand-primary hover:underline mt-2">+ Add Subject</button>
                     )}
                </div>
            </div>
           ))}

            <div className="flex items-center gap-2">
                <input type="text" value={newModuleTitle} onChange={(e) => setNewModuleTitle(e.target.value)} placeholder="New Module Title" className="flex-grow p-2 bg-gray-900 border border-gray-700 rounded-md"/>
                <button onClick={handleAddModule} className="px-4 py-2 font-semibold text-white bg-brand-primary rounded-md">Add Module</button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CourseEditor;