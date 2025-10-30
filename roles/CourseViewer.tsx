
import React from 'react';
import { useData } from '../data/DataContext';
import { Course, Asset, AssetType } from '../types';

interface CourseViewerProps {
  courseId: string;
  onBack: () => void;
}

const themeColors: Record<Course['theme'], string> = {
  professional: 'var(--color-brand-primary)',
  vibrant: 'var(--color-brand-accent-vibrant)',
  modern: 'var(--color-brand-accent-modern)',
};

const AssetRenderer: React.FC<{ asset: Asset }> = ({ asset }) => {
    switch (asset.type) {
        case AssetType.Image:
            return <img src={asset.data} alt={asset.name} className="max-w-full md:max-w-lg mx-auto rounded-lg shadow-md my-4" />;
        case AssetType.Video:
            return <video src={asset.data} controls className="max-w-full md:max-w-lg mx-auto rounded-lg shadow-md my-4" />;
        case AssetType.Audio:
            return <audio src={asset.data} controls className="w-full my-4" />;
        case AssetType.Text:
            return <p className="text-gray-300 my-2 whitespace-pre-wrap">{asset.data}</p>;
        default:
            return <p className="text-red-400">Unknown asset type.</p>
    }
};

const CourseViewer: React.FC<CourseViewerProps> = ({ courseId, onBack }) => {
  const { getCourseById, assets } = useData();
  const course = getCourseById(courseId);

  if (!course) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-red-400">Course could not be found.</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 text-sm text-gray-300 bg-gray-700 rounded-md">
          &larr; Back to Dashboard
        </button>
      </div>
    );
  }

  const primaryColor = themeColors[course.theme] || themeColors.professional;
  
  const dynamicStyles = {
    '--theme-primary': primaryColor,
  } as React.CSSProperties;

  return (
    <div className="container mx-auto px-4 py-8" style={dynamicStyles}>
      <div className="mb-6">
        <button onClick={onBack} className="text-gray-400 hover:text-white mb-4">
          &larr; Back to My Learning
        </button>
        <h1 className="text-4xl font-bold text-gray-100">{course.title}</h1>
        <p className="text-lg text-gray-400 mt-2">{course.description}</p>
      </div>

      <div className="space-y-6">
        {course.modules.map((module, moduleIndex) => (
          <div key={module.id} className="bg-gray-800/50 border border-gray-700 rounded-xl overflow-hidden">
            <div className="p-4" style={{ backgroundColor: 'var(--theme-primary)', color: 'white' }}>
              <h2 className="text-2xl font-semibold">Module {moduleIndex + 1}: {module.title}</h2>
            </div>
            <div className="p-6 space-y-4">
              {module.subjects.map(subject => (
                <div key={subject.id} className="border-b border-gray-700 pb-4 last:border-b-0">
                  <h3 className="text-xl font-semibold text-gray-200">{subject.title}</h3>
                  <div className="pl-4 border-l-2 border-gray-600 mt-2 space-y-3">
                      {subject.focuses.map(focus => (
                        <div key={focus.id}>
                            <h4 className="font-semibold text-gray-300 italic">{focus.title}</h4>
                            <div className="mt-1">
                                {focus.assetIds.map(assetId => {
                                    const asset = assets.find(a => a.id === assetId);
                                    return asset ? <AssetRenderer key={assetId} asset={asset} /> : null;
                                })}
                            </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
               <button 
                className="mt-4 px-5 py-2 font-semibold text-white rounded-md transition-colors"
                style={{ backgroundColor: 'var(--theme-primary)'}}
               >
                Complete Module
               </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CourseViewer;
