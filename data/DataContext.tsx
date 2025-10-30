import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Course, Module, Subject, Focus, Asset, AssetType, Feature, CourseStructureFromAI } from '../types';

// --- Mock Data ---
const initialAssets: Asset[] = [
  { id: 'asset-text-1', name: 'human-trafficking.txt', type: AssetType.Text, data: 'This document covers the required material on human trafficking awareness for TDLR.'},
  { id: 'asset-text-2', name: 'Sanitation Intro', type: AssetType.Text, data: 'Sanitation is the foundation of a safe salon environment.'},
];

const initialCourses: Course[] = [
  {
    id: 'course-1',
    title: 'TDLR 4-Hour Renewal',
    description: 'A comprehensive renewal course for cosmetology professionals.',
    theme: 'professional',
    modules: [
      {
        id: 'module-1',
        title: 'Module 1: Sanitation',
        subjects: [
          {
            id: 'subject-1',
            title: 'Introduction to Salon Safety',
            focuses: [
              { id: 'focus-1', title: 'Welcome to the course', assetIds: [] },
              { id: 'focus-2', title: 'What is Sanitation?', assetIds: ['asset-text-2'] },
            ],
          },
        ],
      },
    ],
  },
];
// --- End Mock Data ---

interface GenerationContext {
  text?: string;
  prompt?: string;
  nextFeature?: Feature;
}

interface DataContextType {
  courses: Course[];
  assets: Asset[];
  generationContext: GenerationContext | null;
  getCourseById: (id: string) => Course | undefined;
  createCourse: (title: string, description: string, sourceDocumentId?: string) => Course;
  createCourseFromStructure: (title: string, structure: CourseStructureFromAI) => Course;
  updateCourseTheme: (courseId: string, theme: Course['theme']) => void;
  addModule: (courseId: string, title: string) => void;
  addSubject: (courseId: string, moduleId: string, title: string) => void;
  addFocus: (courseId: string, moduleId: string, subjectId: string, title: string) => Promise<Focus | undefined>;
  addAsset: (assetData: Omit<Asset, 'id'>) => Asset;
  updateAssetText: (assetId: string, newText: string) => void;
  linkAssetToFocus: (courseId: string, moduleId: string, subjectId: string, focusId: string, assetId: string) => void;
  setGenerationContext: (context: GenerationContext) => void;
  clearGenerationContext: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [generationContext, setGenerationContext] = useState<GenerationContext | null>(null);

  const getCourseById = (id: string) => courses.find(c => c.id === id);

  const createCourse = (title: string, description: string, sourceDocumentId?: string) => {
    const newCourse: Course = {
      id: `course-${Date.now()}`,
      title,
      description,
      modules: [],
      theme: 'professional',
      sourceDocumentId,
    };
    setCourses(prev => [...prev, newCourse]);
    return newCourse;
  };

  const createCourseFromStructure = (title: string, structure: CourseStructureFromAI): Course => {
    let tempAssets = [...assets];
    
    const newModules: Module[] = structure.modules.map(moduleAI => {
        const newSubjects: Subject[] = moduleAI.subjects.map(subjectAI => {
            const newFocuses: Focus[] = subjectAI.focuses.map(focusAI => {
                // Create a new text asset for the content
                const newAsset: Asset = {
                    id: `asset-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                    name: `${focusAI.title.substring(0, 25)}... content`,
                    type: AssetType.Text,
                    data: focusAI.content,
                };
                tempAssets.unshift(newAsset); // Add to the beginning of the assets list

                return {
                    id: `focus-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                    title: focusAI.title,
                    assetIds: [newAsset.id], // Link the new asset
                };
            });
            return {
                id: `subject-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                title: subjectAI.title,
                focuses: newFocuses,
            };
        });
        return {
            id: `module-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
            title: moduleAI.title,
            subjects: newSubjects,
        };
    });

    const newCourse: Course = {
        id: `course-${Date.now()}`,
        title: title,
        description: structure.description,
        modules: newModules,
        theme: 'professional',
    };

    setAssets(tempAssets);
    setCourses(prev => [...prev, newCourse]);
    return newCourse;
  };
  
  const updateCourseTheme = (courseId: string, theme: Course['theme']) => {
    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, theme } : c));
  };

  const addModule = (courseId: string, title: string) => {
    setCourses(prev => prev.map(c => {
      if (c.id === courseId) {
        const newModule: Module = { id: `module-${Date.now()}`, title, subjects: [] };
        return { ...c, modules: [...c.modules, newModule] };
      }
      return c;
    }));
  };

  const addSubject = (courseId: string, moduleId: string, title: string) => {
    setCourses(prev => prev.map(c => {
      if (c.id === courseId) {
        const newModules = c.modules.map(m => {
          if (m.id === moduleId) {
            const newSubject: Subject = { id: `subject-${Date.now()}`, title, focuses: [] };
            return { ...m, subjects: [...m.subjects, newSubject] };
          }
          return m;
        });
        return { ...c, modules: newModules };
      }
      return c;
    }));
  };
  
  const addFocus = (courseId: string, moduleId: string, subjectId: string, title: string): Promise<Focus | undefined> => {
    return new Promise(resolve => {
        let createdFocus: Focus | undefined;

        setCourses(prevCourses => {
            const newCourses = prevCourses.map(c => {
                if (c.id === courseId) {
                    const newModules = c.modules.map(m => {
                        if (m.id === moduleId) {
                            const newSubjects = m.subjects.map(s => {
                                if (s.id === subjectId) {
                                    const newTextAsset = addAsset({
                                        name: `${title} content`,
                                        type: AssetType.Text,
                                        data: 'Generating content...'
                                    });
                                    const newFocus: Focus = { id: `focus-${Date.now()}`, title, assetIds: [newTextAsset.id] };
                                    createdFocus = newFocus;
                                    return { ...s, focuses: [...s.focuses, newFocus] };
                                }
                                return s;
                            });
                            return { ...m, subjects: newSubjects };
                        }
                        return m;
                    });
                    return { ...c, modules: newModules };
                }
                return c;
            });
            return newCourses;
        });

        resolve(createdFocus);
    });
  };

  const addAsset = (assetData: Omit<Asset, 'id'>) => {
    const newAsset: Asset = { ...assetData, id: `asset-${Date.now()}-${Math.random().toString(36).substring(2, 9)}` };
    setAssets(prev => [newAsset, ...prev]);
    return newAsset;
  };

  const updateAssetText = (assetId: string, newText: string) => {
    setAssets(prev => prev.map(a => a.id === assetId ? { ...a, data: newText } : a));
  };

  const linkAssetToFocus = (courseId: string, moduleId: string, subjectId: string, focusId: string, assetId: string) => {
    setCourses(prev => prev.map(c => {
        if (c.id === courseId) {
            const newModules = c.modules.map(m => {
                if (m.id === moduleId) {
                    const newSubjects = m.subjects.map(s => {
                        if (s.id === subjectId) {
                            const newFocuses = s.focuses.map(f => {
                                if (f.id === focusId && !f.assetIds.includes(assetId)) {
                                    return { ...f, assetIds: [...f.assetIds, assetId] };
                                }
                                return f;
                            });
                            return { ...s, focuses: newFocuses };
                        }
                        return s;
                    });
                    return { ...m, subjects: newSubjects };
                }
                return m;
            });
            return { ...c, modules: newModules };
        }
        return c;
    }));
  };

  const clearGenerationContext = () => setGenerationContext(null);

  const value = {
    courses,
    assets,
    generationContext,
    getCourseById,
    createCourse,
    createCourseFromStructure,
    updateCourseTheme,
    addModule,
    addSubject,
    addFocus,
    addAsset,
    updateAssetText,
    linkAssetToFocus,
    setGenerationContext,
    clearGenerationContext,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};