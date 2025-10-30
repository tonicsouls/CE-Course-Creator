
import React, { useState } from 'react';
import { useData } from '../data/DataContext';
import Card from '../components/Card';

interface MyCoursesProps {
  onEditCourse: (courseId: string) => void;
  onLaunchWizard: () => void;
}

const MyCourses: React.FC<MyCoursesProps> = ({ onEditCourse, onLaunchWizard }) => {
  const { courses, createCourse } = useData();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');

  const handleCreateCourse = () => {
    if (!newCourseTitle.trim()) return;
    const newCourse = createCourse(newCourseTitle, newCourseDesc);
    onEditCourse(newCourse.id);
    resetForm();
  };

  const resetForm = () => {
    setNewCourseTitle('');
    setNewCourseDesc('');
    setShowCreateModal(false);
    setShowManualForm(false);
  };
  
  const handleLaunchWizard = () => {
    setShowCreateModal(false);
    onLaunchWizard();
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-100">My Courses</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary transition-colors shadow-lg shadow-brand-primary/20 hover:shadow-brand-primary/40"
        >
          + Create New Course
        </button>
      </div>
      
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 max-w-lg w-full text-center">
                <h3 className="text-2xl font-bold text-gray-100 mb-4">How do you want to create?</h3>
                <p className="text-gray-400 mb-6">Create a course from scratch or let our AI Wizard guide you.</p>
                <div className="flex flex-col space-y-4">
                    <button onClick={handleLaunchWizard} className="w-full px-5 py-3 font-semibold text-white bg-gradient-to-r from-brand-primary to-brand-accent-modern rounded-lg hover:opacity-90 transition-opacity">
                        Launch AI Course Wizard
                    </button>
                    <button onClick={() => { setShowManualForm(true); setShowCreateModal(false); }} className="w-full px-5 py-3 font-semibold text-gray-200 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors">
                        Create Manually
                    </button>
                </div>
                <button onClick={() => setShowCreateModal(false)} className="mt-6 text-sm text-gray-500 hover:text-gray-300">Cancel</button>
            </div>
        </div>
      )}
      
      {showManualForm && (
        <Card title="Create a New Course Manually">
          <div className="space-y-4">
            <input
              type="text"
              value={newCourseTitle}
              onChange={(e) => setNewCourseTitle(e.target.value)}
              placeholder="Course Title (e.g., Advanced Sanitation Protocols)"
              className="w-full p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"
            />
            <textarea
              value={newCourseDesc}
              onChange={(e) => setNewCourseDesc(e.target.value)}
              placeholder="Course Description"
              className="w-full h-24 p-2 bg-gray-900 border border-gray-700 rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none"
            />
            <div className="flex justify-end gap-4">
                <button onClick={resetForm} className="px-4 py-2 text-gray-300">Cancel</button>
                <button onClick={handleCreateCourse} className="px-4 py-2 font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-secondary">Create & Edit</button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <div key={course.id} className="bg-gray-800/50 border border-gray-700 rounded-xl shadow-lg p-6 flex flex-col justify-between hover:border-brand-primary/80 hover:shadow-[0_0_20px_rgba(255,20,147,0.3)] transition-all duration-300">
            <div>
              <h3 className="text-xl font-semibold text-gray-200">{course.title}</h3>
              <p className="text-sm text-gray-400 mt-1">{course.description}</p>
              <p className="text-xs text-gray-500 mt-2">{course.modules.length} Module(s)</p>
            </div>
            <button
              onClick={() => onEditCourse(course.id)}
              className="mt-4 w-full px-4 py-2 font-semibold text-white bg-gray-600 rounded-md hover:bg-gray-500 transition-colors"
            >
              Edit Course
            </button>
          </div>
        ))}
        {courses.length === 0 && !showManualForm && (
            <p className="text-gray-500 col-span-full text-center py-10">You haven't created any courses yet. Click "Create New Course" to get started.</p>
        )}
      </div>
    </div>
  );
};

export default MyCourses;