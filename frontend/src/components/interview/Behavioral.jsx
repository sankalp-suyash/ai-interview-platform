import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Zap, MessageSquare, Award, ArrowRight, Volume2, Loader2, AlertCircle } from 'lucide-react';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { useNavigate } from 'react-router-dom';

const Behavioral = () => {
  const navigate = useNavigate();

  // State: Interview Flow
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [interviewId, setInterviewId] = useState(null);

  // State: Recording
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);

  // Refs
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);

  // --- 1. Start Interview & Generate Question ---
  const startInterview = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.post(API_PATHS.QUESTIONS.GENERATE, {
        type: 'behavioral',
        difficulty: 'Medium',
        topic: 'Leadership'
      });

      if (response.data.success) {
        const newQuestion = response.data.data;

        // Track interview start
        const trackResponse = await axiosInstance.post(API_PATHS.INTERVIEWS.TRACK, {
          type: 'behavioral',
          questionId: newQuestion._id
        });

        setInterviewId(trackResponse.data.data._id);
        setQuestion(newQuestion);
        setInterviewStarted(true);
        setFeedback(null);
        setTranscript('');
      }
    } catch (error) {
      console.error("Error starting behavioral interview:", error);

      // Better error messages for specific scenarios
      if (error.response?.status === 503) {
        alert("AI service is temporarily overloaded. Please try again in a few moments.");
      } else if (error.response?.status === 400) {
        alert("Weekly limit reached! Upgrade to Premium for unlimited interviews.");
      } else if (error.response?.status === 429) {
        alert("API rate limit exceeded. Please try again later.");
      } else {
        alert("Failed to start interview. Please check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // --- 2. Initialize Speech Recognition ---
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        setTranscript(prev => finalTranscript || interimTranscript || prev);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };
    } else {
      alert("Your browser does not support Speech Recognition. Please use Chrome.");
    }

    // Cleanup: Stop recognition when component unmounts
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // --- 3. Recording Controls ---
  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const startRecording = () => {
    setTranscript('');
    setIsRecording(true);
    recognitionRef.current.start();

    // Start Timer
    setRecordingTime(0);
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  };

  // --- 4. Submit & Analyze ---
  const handleSubmit = async () => {
    if (!transcript) return;
    setLoading(true);

    try {
      // Call the backend to analyze the answer
      const response = await axiosInstance.post('/api/interviews/analyze', {
        question: question.title + " " + question.description,
        answer: transcript
      });

      if (response.data.success) {
        setFeedback(response.data.data);
      }

      // Save to Backend - Mark interview as complete
      if (interviewId) {
        await axiosInstance.put(API_PATHS.INTERVIEWS.COMPLETE.replace(':id', interviewId), {
          score: response.data.data?.score || 0,
          feedback: response.data.data,
          transcript: transcript
        });
      }
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Failed to analyze answer. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // --- RENDER: Start Screen ---
  if (!interviewStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-gray-800 rounded-2xl p-8 border border-gray-700">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              Behavioral Interview
            </h1>
            <p className="text-gray-300 text-lg">
              Practice your soft skills with AI. Speak naturally, and get instant feedback on your confidence, clarity, and content.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-gray-700 rounded-xl p-6 text-center">
              <Award className="w-8 h-8 text-amber-400 mx-auto mb-3" />
              <h3 className="font-semibold text-white mb-2">STAR Method</h3>
              <p className="text-gray-400 text-sm">Learn structured answering</p>
            </div>
            <div className="bg-gray-700 rounded-xl p-6 text-center">
              <Zap className="w-8 h-8 text-amber-400 mx-auto mb-3" />
              <h3 className="font-semibold text-white mb-2">Instant Analysis</h3>
              <p className="text-gray-400 text-sm">AI-powered grading</p>
            </div>
            <div className="bg-gray-700 rounded-xl p-6 text-center">
              <Volume2 className="w-8 h-8 text-amber-400 mx-auto mb-3" />
              <h3 className="font-semibold text-white mb-2">Speech to Text</h3>
              <p className="text-gray-400 text-sm">Real-time transcription</p>
            </div>
          </div>

          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-amber-400 mb-2 flex items-center">
              <AlertCircle className="w-5 h-5 mr-2" />
              Important
            </h3>
            <p className="text-amber-200 text-sm">
              This will use 1 of your 2 weekly behavioral interviews.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 px-6 py-4 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-gray-700 transition-colors"
            >
              Back to Dashboard
            </button>
            <button
              onClick={startInterview}
              disabled={loading}
              className="flex-1 px-6 py-4 bg-amber-500 text-white rounded-xl font-semibold hover:bg-amber-600 disabled:opacity-50 transition-colors flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Zap className="w-5 h-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  Start Interview
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER: Interview Screen ---
  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header / Question Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-2">
              {question?.category || 'General'}
            </span>
            <h2 className="text-2xl font-bold text-gray-900">{question?.title}</h2>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-400 hover:text-gray-600"
          >
            Exit
          </button>
        </div>
        <p className="text-gray-700 text-lg leading-relaxed">
          {question?.description}
        </p>

        {question?.tips && (
          <div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-100">
            <h4 className="font-semibold text-amber-800 text-sm mb-2 flex items-center">
              <Zap className="w-4 h-4 mr-1" /> Tips
            </h4>
            <ul className="list-disc list-inside text-sm text-amber-900">
              {question.tips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Recording Area */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col h-[400px]">
          <h3 className="font-semibold text-gray-900 mb-4 flex justify-between items-center">
            Your Answer
            {isRecording && (
              <span className="text-red-500 flex items-center text-sm animate-pulse">
                <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                Recording {formatTime(recordingTime)}
              </span>
            )}
          </h3>

          <div className="flex-1 bg-gray-50 rounded-xl p-4 mb-4 overflow-y-auto border border-gray-100">
            {transcript ? (
              <p className="text-gray-700 whitespace-pre-wrap">{transcript}</p>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                Press the microphone to start speaking...
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={toggleRecording}
              className={`p-4 rounded-full transition-all ${isRecording
                ? 'bg-red-100 text-red-600 hover:bg-red-200'
                : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                }`}
            >
              {isRecording ? <Square className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>

            <button
              onClick={handleSubmit}
              disabled={!transcript || isRecording || loading}
              className="px-6 py-3 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...
                </>
              ) : (
                <>
                  Submit Answer <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Feedback Area */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 h-[400px] overflow-y-auto">
          <h3 className="font-semibold text-gray-900 mb-4">AI Feedback</h3>

          {!feedback ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
              <Award className="w-12 h-12 mb-3 opacity-20" />
              <p>Submit your answer to get<br />detailed feedback based on the STAR method.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Score Header */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <span className="font-medium text-gray-600">Overall Score</span>
                <span className={`text-2xl font-bold ${feedback.score >= 80 ? 'text-green-600' :
                  feedback.score >= 60 ? 'text-amber-600' : 'text-red-600'
                  }`}>
                  {feedback.score}/100
                </span>
              </div>

              {/* Main Feedback */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Summary</h4>
                <p className="text-gray-600 text-sm leading-relaxed">{feedback.feedback}</p>
              </div>

              {/* STAR Analysis */}
              {feedback.starAnalysis && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">STAR Analysis</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex">
                      <span className="w-20 font-medium text-gray-500">Situation:</span>
                      <span className="text-gray-700">{feedback.starAnalysis.situation}</span>
                    </div>
                    <div className="flex">
                      <span className="w-20 font-medium text-gray-500">Task:</span>
                      <span className="text-gray-700">{feedback.starAnalysis.task}</span>
                    </div>
                    <div className="flex">
                      <span className="w-20 font-medium text-gray-500">Action:</span>
                      <span className="text-gray-700">{feedback.starAnalysis.action}</span>
                    </div>
                    <div className="flex">
                      <span className="w-20 font-medium text-gray-500">Result:</span>
                      <span className="text-gray-700">{feedback.starAnalysis.result}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Improvements */}
              {feedback.improvements && feedback.improvements.length > 0 && (
                <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                  <h4 className="text-sm font-semibold text-red-800 mb-2 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" /> Areas for Improvement
                  </h4>
                  <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                    {feedback.improvements.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Behavioral;