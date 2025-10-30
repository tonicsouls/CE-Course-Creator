
import React, { useState, useCallback, useEffect } from 'react';
import { Feature, UserRole } from '../types';
import { useAuth } from '../auth/AuthContext';
import { useData } from '../data/DataContext';

import TabButton from '../components/TabButton';
import ImageGeneration from '../features/ImageGeneration';
import ImageEditing from '../features/ImageEditing';
import VideoGeneration from '../features/VideoGeneration';
import TextToSpeech from '../features/TextToSpeech';
import Chatbot from '../features/Chatbot';
import LiveConversation from '../features/LiveConversation';
import ImageAnalysis from '../features/ImageAnalysis';
import VideoAnalysis from '../features/VideoAnalysis';
import AudioTranscription from '../features/AudioTranscription';
import QuickResponse from '../features/QuickResponse';
import MyCourses from '../features/MyCourses';
import CourseEditor from '../features/CourseEditor';
import ContentLibrary from '../features/ContentLibrary';
import CourseGenerator from '../features/CourseGenerator';
import CourseWizard from '../features/CourseWizard';
import LearnerDashboard from '../roles/LearnerDashboard';
import AdminDashboard from '../roles/AdminDashboard';

const MainLayout: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { generationContext } = useData();
  const [activeFeature, setActiveFeature] = useState<Feature>(Feature.MyCourses);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);

  useEffect(() => {
    if (generationContext?.nextFeature) {
      setActiveFeature(generationContext.nextFeature);
    }
  }, [generationContext]);

  const handleEditCourse = (courseId: string) => {
    setEditingCourseId(courseId);
  };

  const handleBackToCourses = () => {
    setEditingCourseId(null);
    setActiveFeature(Feature.MyCourses);
  };
  
  const handleCourseCreated = (courseId: string) => {
    setActiveFeature(Feature.MyCourses); // Go back to course list to see the new one
    setEditingCourseId(courseId); // Then immediately enter editor for it
  }

  const renderCreatorFeatures = () => {
    if (editingCourseId) {
      return <CourseEditor courseId={editingCourseId} onBack={handleBackToCourses} />;
    }

    switch (activeFeature) {
      case Feature.MyCourses: return <MyCourses onEditCourse={handleEditCourse} onLaunchWizard={() => setActiveFeature(Feature.CourseWizard)} />;
      case Feature.CourseWizard: return <CourseWizard onCourseCreated={handleCourseCreated} onCancel={() => setActiveFeature(Feature.MyCourses)} />;
      case Feature.ContentLibrary: return <ContentLibrary />;
      case Feature.CourseGenerator: return <CourseGenerator onCourseCreated={handleEditCourse} />;
      case Feature.ImageGeneration: return <ImageGeneration />;
      case Feature.ImageEditing: return <ImageEditing />;
      case Feature.VideoGeneration: return <VideoGeneration />;
      case Feature.TextToSpeech: return <TextToSpeech />;
      case Feature.Chatbot: return <Chatbot />;
      case Feature.LiveConversation: return <LiveConversation />;
      case Feature.ImageAnalysis: return <ImageAnalysis />;
      case Feature.VideoAnalysis: return <VideoAnalysis />;
      case Feature.AudioTranscription: return <AudioTranscription />;
      case Feature.QuickResponse: return <QuickResponse />;
      default: return <MyCourses onEditCourse={handleEditCourse} onLaunchWizard={() => setActiveFeature(Feature.CourseWizard)} />;
    }
  };

  const courseFeatures: { id: Feature; label: string; icon: React.ReactElement }[] = [
    { id: Feature.MyCourses, label: 'My Courses', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 16c1.652 0 3.183-.484 4.5-1.287V4.804zM14.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 0114.5 16c1.652 0 3.183-.484 4.5-1.287V4.804A7.968 7.968 0 0014.5 4z" /></svg> },
    { id: Feature.ContentLibrary, label: 'Content Library', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2-2H4a2 2 0 01-2-2v-4z" /></svg> },
  ];
  
  const aiFeatures: { id: Feature; label: string; icon: React.ReactElement }[] = [
    { id: Feature.CourseWizard, label: 'AI Course Wizard', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg> },
    { id: Feature.CourseGenerator, label: 'Generate from Doc', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg> },
    { id: Feature.ImageGeneration, label: 'Generate Image', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" /></svg> },
    { id: Feature.ImageEditing, label: 'Edit Image', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg> },
    { id: Feature.VideoGeneration, label: 'Generate Video', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 001.553.832l3-2a1 1 0 000-1.664l-3-2z" /></svg> },
    { id: Feature.ImageAnalysis, label: 'Analyze Image', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" /></svg> },
    { id: Feature.VideoAnalysis, label: 'Analyze Video', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" /><path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h.01a1 1 0 100-2H10zm3 0a1 1 0 000 2h.01a1 1 0 100-2H13z" clipRule="evenodd" /></svg> },
    { id: Feature.TextToSpeech, label: 'Text to Speech', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm5 10v2a1 1 0 11-2 0v-2a5 5 0 01-5-5H3a1 1 0 110-2h2a5 5 0 015 5v2zm-2.293-6.293a1 1 0 011.414 0l.001.001.001.001L12 8l1.293-1.293a1 1 0 111.414 1.414L13.414 8l1.293 1.293a1 1 0 01-1.414 1.414L12 9.414l-1.293 1.293a1 1 0 01-1.414-1.414L10.586 8 9.293 6.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg> },
    { id: Feature.AudioTranscription, label: 'Transcribe Audio', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" /></svg> },
    { id: Feature.Chatbot, label: 'AI Tutor Chat', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.25-2.75A7.96 7.96 0 012 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM4.832 14.333A6.012 6.012 0 0010 15c3.313 0 6-2.686 6-6s-2.687-6-6-6-6 2.686-6 6c0 1.288.482 2.476 1.332 3.417L4.832 14.333z" clipRule="evenodd" /></svg> },
    { id: Feature.LiveConversation, label: 'Live Conversation', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a6 6 0 00-6 6v3.586l-1.707 1.707A1 1 0 003 15v1a1 1 0 001 1h12a1 1 0 001-1v-1a1 1 0 00-.293-.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" /></svg> },
    { id: Feature.QuickResponse, label: 'Quick Response', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" /></svg> },
  ];

  const renderContent = () => {
    if (!currentUser) return <p>Not authenticated.</p>;

    switch (currentUser.role) {
      case UserRole.Creator:
        return (
          <div className="flex flex-col md:flex-row container mx-auto px-4 py-8 gap-8">
            <nav className="w-full md:w-64 flex-shrink-0">
              <div className="space-y-2">
                <h3 className="px-4 text-sm font-semibold text-gray-500 uppercase tracking-wider">Course Management</h3>
                {courseFeatures.map(({ id, label, icon }) => (
                  <li key={id} className="list-none">
                    <TabButton
                      label={label}
                      isActive={activeFeature === id && !editingCourseId}
                      onClick={() => { setEditingCourseId(null); setActiveFeature(id); }}
                      icon={icon}
                    />
                  </li>
                ))}
              </div>
              <hr className="my-4 border-gray-700" />
              <div className="space-y-2">
                <h3 className="px-4 text-sm font-semibold text-gray-500 uppercase tracking-wider">AI Tools</h3>
                {aiFeatures.map(({ id, label, icon }) => (
                  <li key={id} className="list-none">
                    <TabButton
                      label={label}
                      isActive={activeFeature === id && !editingCourseId}
                      onClick={() => { setEditingCourseId(null); setActiveFeature(id); }}
                      icon={icon}
                    />
                  </li>
                ))}
              </div>
            </nav>
            <main className="flex-grow min-w-0">
              {renderCreatorFeatures()}
            </main>
          </div>
        );
      case UserRole.Learner:
        return <LearnerDashboard />;
      case UserRole.Admin:
        return <AdminDashboard />;
      default:
        return <p>Invalid Role</p>;
    }
  };

  return (
    <div className="min-h-screen bg-base-dark font-sans">
      <header className="bg-black/50 backdrop-blur-md shadow-lg sticky top-0 z-10 border-b border-gray-800">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-display text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-accent-vibrant">
              AI-First LMS
            </h1>
            <p className="text-sm text-gray-400">
              Role: <span className="font-semibold text-gray-200">{currentUser?.role}</span>
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-300 hidden sm:block">{currentUser?.email}</span>
            <button
              onClick={logout}
              className="px-3 py-2 text-sm font-medium text-gray-300 bg-gray-700/50 rounded-md hover:bg-gray-700 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      {renderContent()}
    </div>
  );
};

export default MainLayout;