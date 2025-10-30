
import React, { useState } from 'react';
import { AuthProvider, useAuth } from './auth/AuthContext';
import LoginPage from './auth/LoginPage';
import SignupPage from './auth/SignupPage';
import MainLayout from './layouts/MainLayout';
import Spinner from './components/Spinner';
import { DataProvider } from './data/DataContext';

const AppContainer: React.FC = () => {
  const { currentUser, loading } = useAuth();
  const [showLoginPage, setShowLoginPage] = useState(true);

  if (loading) {
    return (
      <div className="min-h-screen bg-base-dark flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!currentUser) {
    if (showLoginPage) {
      return <LoginPage onSwitchToSignup={() => setShowLoginPage(false)} />;
    } else {
      return <SignupPage onSwitchToLogin={() => setShowLoginPage(true)} />;
    }
  }

  return (
    <DataProvider>
      <MainLayout />
    </DataProvider>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContainer />
    </AuthProvider>
  );
};

export default App;
