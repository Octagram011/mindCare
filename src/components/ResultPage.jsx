import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, MessageSquare, Send, User, Bot, ArrowLeft, Download, 
  AlertCircle, Clock, CheckCircle, RefreshCw, Copy, Share2,
  Heart, Activity, Shield, Plus, Minus, FileText, Calendar
} from 'lucide-react';
import { callGeminiAPI, createMedicalPrompt } from '../../utils/geminiAPI';

export default function ResultPage() {
  const navigate = useNavigate();
  const [analysisData, setAnalysisData] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    analysis: true,
    recommendations: true,
    followup: true
  });
  
  const chatEndRef = useRef(null);
  const messagesRef = useRef(null);

  useEffect(() => {
    // Load analysis data from sessionStorage
    const storedData = sessionStorage.getItem('medicalAnalysisResult');
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData);
        setAnalysisData(parsedData);
      } catch (error) {
        console.error('Error parsing stored analysis data:', error);
        navigate('/'); // Redirect to home if data is invalid
      }
    } else {
      // No analysis data found, redirect to home
      navigate('/');
    }
  }, [navigate]);

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleFollowUpQuestion = async () => {
    if (!newQuestion.trim() || !analysisData) return;

    setIsLoading(true);
    const userMessage = { 
      id: Date.now(), 
      type: 'user', 
      content: newQuestion,
      timestamp: new Date()
    };

    setChatHistory(prev => [...prev, userMessage]);
    setNewQuestion('');

    try {
      const contextPrompt = `
MEDICAL AI FOLLOW-UP CONSULTATION

CONTEXT - Previous Analysis:
Patient Input: "${analysisData.inputData}"
Initial Assessment: "${analysisData.result.condition}"
Severity: "${analysisData.result.severity}"
Previous Recommendations: ${analysisData.result.recommendations.join(', ')}

FOLLOW-UP QUESTION: "${newQuestion}"

INSTRUCTIONS:
- You are continuing a medical consultation
- Provide detailed, helpful medical information
- Reference the previous analysis when relevant
- ONLY respond to medical/health questions
- If not health-related, say: "I can only discuss medical and health topics in this consultation."
- Always include appropriate medical disclaimers
- Be supportive and informative

Please provide a comprehensive medical response to the follow-up question.
`;

      const response = await callGeminiAPI(contextPrompt);
      
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response,
        timestamp: new Date()
      };

      setChatHistory(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: `I apologize, but I'm having trouble processing your question right now. Please try again in a moment. Error: ${error.message}`,
        timestamp: new Date(),
        isError: true
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const getSeverityColor = (severity) => {
    switch(severity?.toLowerCase()) {
      case 'mild': return 'text-green-600 bg-green-50 border-green-200';
      case 'moderate': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'severe': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const downloadReport = () => {
    if (!analysisData) return;

    const report = `
MEDICAL ANALYSIS REPORT
Generated: ${new Date(analysisData.result.timestamp).toLocaleDateString()}
Input Type: ${analysisData.inputType}
${analysisData.fileName ? `File: ${analysisData.fileName}` : ''}

PATIENT INPUT:
${analysisData.inputData}

ANALYSIS:
Condition: ${analysisData.result.condition}
Severity: ${analysisData.result.severity}

RECOMMENDATIONS:
${analysisData.result.recommendations.map((rec, i) => `${i + 1}. ${rec}`).join('\n')}

FOLLOW-UP CONVERSATION:
${chatHistory.map(msg => `${msg.type.toUpperCase()} (${msg.timestamp.toLocaleTimeString()}): ${msg.content}`).join('\n\n')}

DISCLAIMER:
This analysis is for informational purposes only and should not replace professional medical advice.
Consult with qualified healthcare professionals for proper medical evaluation and treatment.
    `;
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medical-analysis-${new Date().getTime()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBackToHome = () => {
    // Clear the stored analysis data
    sessionStorage.removeItem('medicalAnalysisResult');
    navigate('/');
  };

  // Show loading state while analysis data is being loaded
  if (!analysisData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-300 to-indigo-400 flex items-center justify-center">
        <div className="text-white text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>Loading analysis results...</p>
        </div>
      </div>
    );
  }

  const { result: analysis, inputData, inputType, fileName } = analysisData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-300 to-indigo-400">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-purple-300 rounded-full blur-3xl opacity-30 -top-48 -left-48 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-pink-300 rounded-full blur-3xl opacity-30 -bottom-48 -right-48 animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <button 
              onClick={handleBackToHome}
              className="mr-4 p-2 bg-white/20 rounded-lg text-white hover:bg-white/30 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center">
              <Brain className="w-8 h-8 text-white mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-white">Medical Analysis Results</h1>
                <p className="text-white/80 text-sm">
                  {inputType === 'symptoms' ? 'Symptom Analysis' : 'Document Analysis'}
                  {fileName && ` • ${fileName}`}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={downloadReport}
              className="p-2 bg-white/20 rounded-lg text-white hover:bg-white/30 transition-colors"
              title="Download Report"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Analysis Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Initial Analysis Card */}
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                  <AlertCircle className="w-5 h-5 mr-2 text-purple-600" />
                  Initial Analysis
                </h2>
                <button onClick={() => toggleSection('analysis')}>
                  {expandedSections.analysis ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </button>
              </div>

              {expandedSections.analysis && (
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-700 mb-2">
                      {inputType === 'symptoms' ? 'Symptoms Described:' : 'Document Content:'}
                    </h4>
                    <p className="text-gray-600 text-sm whitespace-pre-wrap">{inputData}</p>
                  </div>

                  <div className={`p-4 rounded-lg border ${getSeverityColor(analysis.severity)}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Assessment: {analysis.condition}</h4>
                    </div>
                    <p className="text-sm">Severity Level: <span className="font-semibold">{analysis.severity}</span></p>
                  </div>

                  <div className="flex items-center text-xs text-gray-500">
                    <Clock className="w-4 h-4 mr-1" />
                    Generated on {new Date(analysis.timestamp).toLocaleString()}
                  </div>
                </div>
              )}
            </div>

            {/* Recommendations Card */}
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
                  Recommendations
                </h2>
                <button onClick={() => toggleSection('recommendations')}>
                  {expandedSections.recommendations ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </button>
              </div>

              {expandedSections.recommendations && (
                <div className="space-y-3">
                  {analysis.recommendations.map((rec, index) => (
                    <div key={index} className="flex items-start p-3 bg-purple-50 rounded-lg">
                      <span className="w-6 h-6 bg-purple-600 text-white text-xs rounded-full flex items-center justify-center mr-3 mt-0.5">
                        {index + 1}
                      </span>
                      <p className="text-gray-700 text-sm flex-1">{rec}</p>
                      <button
                        onClick={() => copyToClipboard(rec)}
                        className="ml-2 p-1 text-gray-400 hover:text-gray-600"
                        title="Copy recommendation"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Follow-up Chat Card */}
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                  <MessageSquare className="w-5 h-5 mr-2 text-blue-600" />
                  Follow-up Consultation
                </h2>
                <button onClick={() => toggleSection('followup')}>
                  {expandedSections.followup ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </button>
              </div>

              {expandedSections.followup && (
                <div>
                  {/* Chat Messages */}
                  <div 
                    ref={messagesRef}
                    className="h-64 overflow-y-auto mb-4 space-y-3 p-3 bg-gray-50 rounded-lg"
                  >
                    {chatHistory.length === 0 ? (
                      <div className="text-center text-gray-500 py-8">
                        <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>Ask any follow-up questions about your analysis</p>
                        <p className="text-xs mt-1">Example: "What lifestyle changes should I prioritize?"</p>
                      </div>
                    ) : (
                      chatHistory.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                              message.type === 'user'
                                ? 'bg-purple-600 text-white'
                                : message.isError
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-white text-gray-700 shadow-sm'
                            }`}
                          >
                            <div className="flex items-start">
                              {message.type === 'bot' && (
                                <Bot className="w-4 h-4 mr-2 mt-0.5 text-purple-600" />
                              )}
                              <div className="flex-1">
                                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                <p className={`text-xs mt-1 ${
                                  message.type === 'user' ? 'text-purple-200' : 'text-gray-400'
                                }`}>
                                  {message.timestamp.toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-white text-gray-700 shadow-sm max-w-xs px-4 py-2 rounded-2xl">
                          <div className="flex items-center">
                            <Bot className="w-4 h-4 mr-2 text-purple-600" />
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Input Area */}
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleFollowUpQuestion()}
                      placeholder="Ask a follow-up question..."
                      disabled={isLoading}
                      className="flex-1 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50"
                    />
                    <button
                      onClick={handleFollowUpQuestion}
                      disabled={!newQuestion.trim() || isLoading}
                      className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                      {isLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Session Overview</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center">
                    <Activity className="w-5 h-5 text-purple-600 mr-2" />
                    <span className="text-sm font-medium">Input Type</span>
                  </div>
                  <span className="text-sm font-bold text-purple-600 capitalize">{inputType}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                  <div className="flex items-center">
                    <MessageSquare className="w-5 h-5 text-pink-600 mr-2" />
                    <span className="text-sm font-medium">Follow-up Questions</span>
                  </div>
                  <span className="text-sm font-bold text-pink-600">{chatHistory.filter(m => m.type === 'user').length}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-lg">
                  <div className="flex items-center">
                    <Calendar className="w-5 h-5 text-indigo-600 mr-2" />
                    <span className="text-sm font-medium">Analysis Date</span>
                  </div>
                  <span className="text-sm font-bold text-indigo-600">
                    {new Date(analysis.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6">
              <h3 className="font-semibold text-gray-800 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button 
                  onClick={downloadReport}
                  className="w-full p-3 text-left bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                >
                  <div className="flex items-center">
                    <FileText className="w-5 h-5 text-purple-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-800">Download Report</p>
                      <p className="text-xs text-gray-600">Generate full analysis document</p>
                    </div>
                  </div>
                </button>
                <button 
                  onClick={handleBackToHome}
                  className="w-full p-3 text-left bg-pink-50 hover:bg-pink-100 rounded-lg transition-colors"
                >
                  <div className="flex items-center">
                    <ArrowLeft className="w-5 h-5 text-pink-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-800">New Analysis</p>
                      <p className="text-xs text-gray-600">Start a new medical consultation</p>
                    </div>
                  </div>
                </button>
                <button 
                  onClick={() => copyToClipboard(analysis.fullResponse)}
                  className="w-full p-3 text-left bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                >
                  <div className="flex items-center">
                    <Share2 className="w-5 h-5 text-indigo-600 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-800">Copy Analysis</p>
                      <p className="text-xs text-gray-600">Copy full response to clipboard</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Important Notice */}
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6 border-l-4 border-yellow-400">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-yellow-500 mr-3 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Medical Disclaimer</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    This AI analysis is for informational purposes only and should not replace professional medical advice, diagnosis, or treatment. Always seek the advice of qualified healthcare providers with any questions you may have regarding a medical condition.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}