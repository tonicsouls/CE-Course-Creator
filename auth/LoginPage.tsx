import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import Spinner from '../components/Spinner';

interface LoginPageProps {
  onSwitchToSignup: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onSwitchToSignup }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // Password is for UI simulation only
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async (loginEmail: string) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(loginEmail);
      if (!user) {
        setError('No account found with that email. Please check the email or sign up.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter an email.');
      return;
    }
    handleLogin(email);
  };

  return (
    <div className="min-h-screen bg-base-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <h1 className="text-5xl font-display text-gray-100">
              AI-First LMS
            </h1>
            <p className="text-gray-400 mt-4">Sign in to continue</p>
        </div>
        
        <div className="bg-black/60 backdrop-blur-sm border border-gray-800 rounded-xl shadow-2xl p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email Address</label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your.email@example.com"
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
                        placeholder="••••••••"
                        className="mt-1 block w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        required
                    />
                </div>
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary disabled:bg-gray-600"
                    >
                       {loading ? <Spinner size="sm" /> : 'Sign In'}
                    </button>
                </div>
            </form>
            <p className="mt-6 text-center text-sm text-gray-400">
                Don't have an account?{' '}
                <button onClick={onSwitchToSignup} className="font-medium text-brand-primary hover:text-brand-secondary">
                    Sign up
                </button>
            </p>
            
            <div className="mt-6 border-t border-gray-700 pt-6">
                 <p className="text-center text-sm font-medium text-gray-400 mb-3">Test Mode</p>
                 <div className="flex flex-col space-y-2">
                     <button onClick={() => handleLogin('creator@lms.com')} disabled={loading} className="w-full text-sm py-2 px-4 bg-gray-700 hover:bg-gray-600 rounded-md disabled:opacity-50">Sign in as Creator</button>
                     <button onClick={() => handleLogin('learner@lms.com')} disabled={loading} className="w-full text-sm py-2 px-4 bg-gray-700 hover:bg-gray-600 rounded-md disabled:opacity-50">Sign in as Learner</button>
                     <button onClick={() => handleLogin('admin@lms.com')} disabled={loading} className="w-full text-sm py-2 px-4 bg-gray-700 hover:bg-gray-600 rounded-md disabled:opacity-50">Sign in as Admin</button>
                 </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;