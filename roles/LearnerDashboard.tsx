import React, { useState } from 'react';
import Card from '../components/Card';
import { useData } from '../data/DataContext';
import CourseViewer from './CourseViewer';

const LearnerDashboard: React.FC = () => {
  const { courses } = useData();
  const [viewingCourseId, setViewingCourseId] = useState<string | null>(null);
  
  // Dummy progress data, in a real app this would come from the user's record
  const progressData: {[key: string]: { progress: number, status: string }} = {
      'course-1': { progress: 50, status: 'Module 2 of 4 complete'},
  };

  const getCourseProgress = (courseId: string) => {
      return progressData[courseId] || { progress: 0, status: 'Not Started' };
  }

  if (viewingCourseId) {
    return <CourseViewer courseId={viewingCourseId} onBack={() => setViewingCourseId(null)} />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold text-gray-100 mb-6">My Learning Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => {
            const { progress, status } = getCourseProgress(course.id);
            return (
                <div key={course.id} className="bg-gray-800/50 border border-gray-700 rounded-xl shadow-lg p-6 flex flex-col justify-between">
                    <div>
                    <h3 className="text-xl font-semibold text-gray-200">{course.title}</h3>
                    <p className="text-sm text-gray-400 mt-1">{status}</p>
                    </div>
                    <div className="mt-4">
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                        <div className="bg-brand-primary h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-right text-xs text-gray-400 mt-1">{progress}% Complete</p>
                    </div>
                    <button
                        onClick={() => setViewingCourseId(course.id)}
                        disabled={progress === 100}
                        className="mt-4 w-full px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                    >
                        {progress === 100 ? 'Review Course' : (progress > 0 ? 'Resume Course' : 'Start Course')}
                    </button>
                </div>
            )
        })}
      </div>

      <div className="mt-12">
        <Card title="My Certificates">
           <div className="text-center text-gray-400 py-8">
             <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             <p className="mt-2">You have 0 completed course certificates.</p>
             <button disabled className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-gray-600 rounded-md disabled:cursor-not-allowed">
                View & Download Certificates
             </button>
           </div>
        </Card>
      </div>
    </div>
  );
};

export default LearnerDashboard;