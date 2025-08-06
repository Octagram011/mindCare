import React from 'react';
import { Brain } from 'lucide-react';

const LoadingSpinner = ({ message = "Analyzing with Gemini AI..." }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-300 to-indigo-400 flex items-center justify-center">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-purple-300 rounded-full blur-3xl opacity-30 -top-48 -left-48 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-pink-300 rounded-full blur-3xl opacity-30 -bottom-48 -right-48 animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute w-64 h-64 bg-indigo-300 rounded-full blur-3xl opacity-20 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="relative z-10 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-lg mb-6 animate-bounce">
          <Brain className="w-10 h-10 text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-4">MindCare AI</h2>
        <div className="flex items-center justify-center space-x-2 mb-4">
          <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
          <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
        </div>
        <p className="text-white/90 text-lg">{message}</p>
        <div className="mt-8">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;