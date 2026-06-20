
import React, { useState, useEffect } from 'react';
import { StudyIcon, MailIcon } from './icons';

interface LoginScreenProps {
  onLogin: (email: string) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'enterEmail' | 'verifyEmail'>('enterEmail');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    let interval: number;
    if (resendTimer > 0) {
      interval = window.setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
        setError('Please enter a valid email address.');
        return;
    }
    setError('');
    setIsLoading(true);
    
    // Simulate network request to send magic link
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsLoading(false);
    setStep('verifyEmail');
    setResendTimer(30);
  };

  const handleVerify = async () => {
    setIsLoading(true);
    // Simulate verification request
    await new Promise(resolve => setTimeout(resolve, 1500));
    onLogin(email);
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
    setResendTimer(30);
  };

  const Card: React.FC<{children: React.ReactNode}> = ({ children }) => (
    <div className="w-full max-w-md p-8 space-y-8 glass rounded-2xl shadow-2xl text-center relative overflow-hidden">
      {isLoading && (
          <div className="absolute inset-0 bg-base-100/50 backdrop-blur-sm z-50 flex items-center justify-center">
              <div className="flex flex-col items-center">
                <svg className="animate-spin h-10 w-10 text-primary mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-base-content font-medium">Please wait...</p>
              </div>
          </div>
      )}
      {children}
    </div>
  );

  if (step === 'verifyEmail') {
    return (
        <div className="min-h-screen bg-base-100 flex items-center justify-center p-4 animate-fade-in">
            <Card>
                <div className="inline-block bg-accent/20 p-4 rounded-full mb-6 ring-2 ring-accent/50 animate-bounce">
                    <MailIcon className="w-16 h-16 text-accent" />
                </div>
                <h1 className="text-3xl font-bold text-base-content mb-2">
                    Check your email
                </h1>
                <p className="text-lg text-base-content/70 mb-8">
                    We've sent a magic link to <br/> <strong className="text-base-content font-semibold">{email}</strong>.
                </p>
                <div className="space-y-4">
                    <button
                        onClick={handleVerify}
                        disabled={isLoading}
                        className="w-full btn btn-primary bg-primary hover:bg-primary-focus text-primary-content font-bold py-3 px-8 rounded-full shadow-lg shadow-primary/30 text-lg transition-all hover:scale-105 active:scale-95"
                    >
                        Verify & Sign In
                    </button>
                    
                    <div className="flex flex-col gap-2">
                        <button
                            onClick={handleResend}
                            disabled={resendTimer > 0 || isLoading}
                            className={`text-sm font-medium ${resendTimer > 0 ? 'text-base-content/40 cursor-not-allowed' : 'text-primary hover:underline'}`}
                        >
                            {resendTimer > 0 ? `Resend email in ${resendTimer}s` : 'Resend email'}
                        </button>

                        <button
                            onClick={() => {
                                setError('');
                                setStep('enterEmail');
                                setResendTimer(0);
                            }}
                            disabled={isLoading}
                            className="text-base-content/60 hover:text-base-content transition-colors text-sm"
                        >
                            ← Use a different email
                        </button>
                    </div>
                </div>
            </Card>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-100 flex items-center justify-center p-4 animate-fade-in">
        <Card>
            <div className="inline-block bg-primary/20 p-4 rounded-full mb-6 ring-2 ring-primary/50">
                <StudyIcon className="w-16 h-16 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-base-content mb-2 bg-gradient-to-r from-primary via-accent to-secondary text-transparent bg-clip-text">
                AI Study Planner
            </h1>
            <p className="text-lg text-base-content/70 mb-8">
                Sign in to unlock your learning potential.
            </p>
            <form onSubmit={handleContinue} className="w-full">
                <div className="relative mb-4">
                     <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <MailIcon className="h-5 w-5 text-base-content/40" />
                    </div>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className={`w-full bg-base-100/50 border-2 rounded-full py-4 pl-12 pr-4 text-lg focus:ring-0 transition-all outline-none ${error ? 'border-error focus:border-error' : 'border-base-300 focus:border-primary'}`}
                        required
                        autoCapitalize="none"
                        autoCorrect="off"
                        autoFocus
                    />
                </div>
                {error && (
                    <div className="flex items-center gap-2 text-error text-sm mb-4 bg-error/10 p-3 rounded-lg animate-fade-in">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {error}
                    </div>
                )}
                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full btn btn-primary bg-primary hover:bg-primary-focus text-primary-content font-bold py-3 px-8 rounded-full shadow-lg shadow-primary/30 text-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-70 disabled:scale-100"
                >
                    Continue with Email
                </button>
            </form>
            <div className="mt-8 pt-6 border-t border-base-content/10">
                 <p className="text-xs text-base-content/50">
                    By clicking "Continue", you agree to our Terms of Service and Privacy Policy.
                </p>
            </div>
        </Card>
    </div>
  );
};

export default LoginScreen;
