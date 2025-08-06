import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, FileText, MessageSquare, Heart, Shield, Activity, Upload, Send, AlertCircle } from 'lucide-react';
import { callGeminiAPI, parseGeminiResponse, createMedicalPrompt, readFileAsText } from '../../utils/geminiAPI';
import LoadingSpinner from './LoadingSpinner';

export default function HomePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('symptoms');
  const [symptoms, setSymptoms] = useState('');
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleSubmit = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      let inputData = '';
      
      if (activeTab === 'symptoms') {
        inputData = symptoms;
      } else if (file) {
        inputData = await readFileAsText(file);
      }

      if (!inputData.trim()) {
        setError('Please provide input data for analysis');
        setIsProcessing(false);
        return;
      }

      const medicalPrompt = createMedicalPrompt(inputData);
      const response = await callGeminiAPI(medicalPrompt);
      
      // Check if the response indicates non-medical content
      if (response.toLowerCase().includes('only provide assistance with medical') || 
          response.toLowerCase().includes('not medical-related')) {
        setError('Please provide medical or health-related information only.');
        setIsProcessing(false);
        return;
      }

      const parsedResult = parseGeminiResponse(response);
      
      // Store result in sessionStorage to pass to result page
      sessionStorage.setItem('medicalAnalysisResult', JSON.stringify({
        result: parsedResult,
        inputData: inputData,
        inputType: activeTab,
        fileName: file?.name || null
      }));

      // Navigate to result page
      navigate('/result');

    } catch (error) {
      setError(`Failed to analyze: ${error.message}`);
      setIsProcessing(false);
    }
  };

  if (isProcessing) {
    return <LoadingSpinner message="Analyzing your medical data with Gemini AI..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-300 to-indigo-400">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-purple-300 rounded-full blur-3xl opacity-30 -top-48 -left-48 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-pink-300 rounded-full blur-3xl opacity-30 -bottom-48 -right-48 animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute w-64 h-64 bg-indigo-300 rounded-full blur-3xl opacity-20 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" style={{animationDelay: '4s'}}></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-lg mb-6">
            <Brain className="w-10 h-10 text-purple-600" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">MindCare AI</h1>
          <p className="text-white/90 text-lg">Gemini-Powered Medical Analysis</p>
        </div>

        {/* Main Card */}
        <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-lg rounded-3xl shadow-2xl p-8">
          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="text-center p-4 rounded-xl bg-purple-50 transition-transform hover:scale-105">
              <Heart className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <h3 className="font-semibold text-gray-800 mb-1">AI-Powered Analysis</h3>
              <p className="text-sm text-gray-600">AI-based medical screening</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-pink-50 transition-transform hover:scale-105">
              <Shield className="w-8 h-8 text-pink-600 mx-auto mb-2" />
              <h3 className="font-semibold text-gray-800 mb-1">Medical Focus</h3>
              <p className="text-sm text-gray-600">Health-only responses</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-indigo-50 transition-transform hover:scale-105">
              <Activity className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
              <h3 className="font-semibold text-gray-800 mb-1">Smart Insights</h3>
              <p className="text-sm text-gray-600">Detailed recommendations</p>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Input Tabs */}
          <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('symptoms')}
              className={`flex-1 py-3 px-4 rounded-md font-medium transition-all ${
                activeTab === 'symptoms'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <MessageSquare className="w-4 h-4 inline mr-2" />
              Describe Symptoms
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-3 px-4 rounded-md font-medium transition-all ${
                activeTab === 'upload'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <FileText className="w-4 h-4 inline mr-2" />
              Upload Report
            </button>
          </div>

          {/* Input Content */}
          <div className="mb-6">
            {activeTab === 'symptoms' ? (
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Describe your symptoms or health concerns
                </label>
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Please describe your symptoms, how long you've been experiencing them, and any relevant medical history..."
                  className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none transition-all"
                  rows="6"
                />
              </div>
            ) : (
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Upload Medical Report or Document
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-purple-400 transition-colors">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-2">Drop your medical document here or click to browse</p>
                  <p className="text-sm text-gray-500 mb-4">Supports text files (.txt)</p>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".txt"
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="inline-block px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 cursor-pointer transition-colors"
                  >
                    Choose File
                  </label>
                  {file && (
                    <p className="mt-4 text-sm text-gray-600">
                      Selected: {file.name}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={isProcessing || (activeTab === 'symptoms' && !symptoms) || (activeTab === 'upload' && !file)}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02]"
          >
            <span className="flex items-center justify-center">
              <Send className="w-5 h-5 mr-2" />
              Generate Medical Analysis
            </span>
          </button>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-white/80">
          <p className="text-sm">
            AI based medical screrening, consultation with a healthcare professional is recommended for accurate diagnosis and treatment.
          </p>
        </div>
      </div>
    </div>
  );
}