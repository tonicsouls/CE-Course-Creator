
import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { UserRole } from '../types';
import Spinner from '../components/Spinner';

interface SignupPageProps {
  onSwitchToLogin: () => void;
}

const SignupPage: React.FC<SignupPageProps> = ({ onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.Creator);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(name, email, role);
      // On successful signup, the App component will automatically redirect.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
     <div className="min-h-screen bg-base-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <h1 className="text-5xl font-display text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-accent-vibrant">
              Create Account
            </h1>
            <p className="text-gray-400 mt-4">Join the AI-First LMS Platform</p>
        </div>
        
        <div className="bg-black/60 backdrop-blur-sm border border-gray-800 rounded-xl shadow-2xl p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
                 <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-300">Full Name</label>
                    <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email Address</label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        required
                    />
                </div>
                 <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-300">Password</label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-300">I am a...</label>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                       <button type="button" onClick={() => setRole(UserRole.Creator)} className={`px-4 py-2 text-sm rounded-md border ${role === UserRole.Creator ? 'bg-brand-primary border-brand-primary' : 'bg-gray-700 border-gray-600 hover:bg-gray-600'}`}>
                           Course Creator
                       </button>
                       <button type="button" onClick={() => setRole(UserRole.Learner)} className={`px-4 py-2 text-sm rounded-md border ${role === UserRole.Learner ? 'bg-brand-primary border-brand-primary' : 'bg-gray-700 border-gray-600 hover:bg-gray-600'}`}>
                           Learner
                       </button>
                    </div>
                </div>

                {error && <p className="text-red-400 text-sm">{error}</p>}
                <div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary disabled:bg-gray-600"
                    >
                       {loading ? <Spinner size="sm" /> : 'Create Account'}
                    </button>
                </div>
            </form>
             <p className="mt-6 text-center text-sm text-gray-400">
                Already have an account?{' '}
                <button onClick={onSwitchToLogin} className="font-medium text-brand-primary hover:text-brand-secondary">
                    Sign in
                </button>
            </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;