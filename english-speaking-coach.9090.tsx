import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, CheckCircle, AlertCircle, BookOpen, TrendingUp, Mic, Square, Play } from 'lucide-react';

export default function EnglishSpeakingCoach() {
  const [studentText, setStudentText] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check if browser supports speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        setStudentText(prev => prev + finalTranscript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        if (isRecording && !isPaused) {
          recognitionRef.current.start();
        }
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isRecording, isPaused]);

  const startRecording = () => {
    if (recognitionRef.current) {
      setStudentText('');
      setAnalysis(null);
      recognitionRef.current.start();
      setIsRecording(true);
      setIsPaused(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  const analyzeText = (text) => {
    if (!text.trim()) return;

    const errors = [];
    const patterns = [];
    
    // Repetition detection
    const words = text.toLowerCase().split(/\s+/);
    const phrases = {};
    for (let i = 0; i < words.length - 1; i++) {
      const twoWord = words[i] + ' ' + words[i + 1];
      phrases[twoWord] = (phrases[twoWord] || 0) + 1;
    }
    
    Object.entries(phrases).forEach(([phrase, count]) => {
      if (count > 2 && phrase !== 'i am' && phrase !== 'to be' && phrase !== 'i was') {
        errors.push({
          type: 'Repetition',
          original: `"${phrase}" (used ${count} times)`,
          correction: 'Vary your expressions',
          explanation: 'Repeating phrases makes speech monotonous'
        });
        patterns.push('Phrase repetition');
      }
    });

    // Filler words
    const fillers = ['you see', 'you know', 'i mean', 'like', 'um', 'uh', 'basically', 'actually'];
    fillers.forEach(filler => {
      const regex = new RegExp('\\b' + filler + '\\b', 'gi');
      const matches = text.match(regex);
      if (matches && matches.length > 1) {
        errors.push({
          type: 'Filler Words',
          original: `"${filler}" (${matches.length}x)`,
          correction: 'Pause instead, or use stronger transitions',
          explanation: 'Fillers weaken your message and reduce confidence'
        });
        patterns.push('Filler words');
      }
    });

    // Subject-verb agreement
    if (/\b(he|she|it|this|that|grammar)\s+are\b/gi.test(text)) {
      errors.push({
        type: 'Subject-Verb Agreement',
        original: 'Using "are" with singular subjects',
        correction: 'Use "is" with he/she/it/this/that',
        explanation: 'Subject and verb must agree in number'
      });
      patterns.push('Subject-verb agreement');
    }

    if (/\b(they|we)\s+is\b/gi.test(text)) {
      errors.push({
        type: 'Subject-Verb Agreement',
        original: 'Using "is" with plural subjects',
        correction: 'Use "are" with they/we',
        explanation: 'Subject and verb must agree in number'
      });
      patterns.push('Subject-verb agreement');
    }

    // Run-on sentences (checking for very long segments without punctuation)
    const sentences = text.split(/[.!?]+/);
    sentences.forEach(sentence => {
      const wordCount = sentence.trim().split(/\s+/).length;
      if (wordCount > 30) {
        errors.push({
          type: 'Run-on Sentence',
          original: `Very long sentence detected (${wordCount} words)`,
          correction: 'Break into 2-3 shorter sentences',
          explanation: 'Long sentences confuse listeners. Aim for 15-20 words per sentence'
        });
        patterns.push('Run-on sentences');
      }
    });

    // Redundancy
    if (/for (them|you) to.*for (them|you) to/gi.test(text)) {
      errors.push({
        type: 'Redundancy',
        original: 'Repeated phrase structure',
        correction: 'Use simpler expressions like "so they can"',
        explanation: 'Simpler is clearer and more professional'
      });
      patterns.push('Redundancy');
    }

    // Articles
    if (/\b(I am|he is|she is)\s+(teacher|student|engineer|doctor|nurse|manager)\b/gi.test(text)) {
      errors.push({
        type: 'Missing Article',
        original: 'Missing "a" or "an" before job titles',
        correction: 'I am a teacher / He is an engineer',
        explanation: 'Singular countable nouns need "a/an/the"'
      });
      patterns.push('Article errors');
    }

    // Create corrected version
    let corrected = text;
    
    // Remove common fillers
    corrected = corrected.replace(/\byou see\b,?\s*/gi, '');
    corrected = corrected.replace(/\byou know\b,?\s*/gi, '');
    corrected = corrected.replace(/\bI mean\b,?\s*/gi, '');
    corrected = corrected.replace(/\buh\b\s*/gi, '');
    corrected = corrected.replace(/\bum\b\s*/gi, '');
    corrected = corrected.replace(/\bbasically\b,?\s*/gi, '');
    corrected = corrected.replace(/\bactually\b,?\s*/gi, '');
    
    // Fix common grammar issues
    corrected = corrected.replace(/\bgrammar are\b/gi, 'grammar is');
    corrected = corrected.replace(/\b(he|she|it) are\b/gi, '$1 is');
    corrected = corrected.replace(/\b(they|we) is\b/gi, '$1 are');
    corrected = corrected.replace(/for them to know, for them to/gi, 'so they can');
    
    // Clean up extra spaces
    corrected = corrected.replace(/\s+/g, ' ').trim();
    
    const analysisResult = {
      original: text,
      errors,
      patterns: [...new Set(patterns)],
      corrected,
      errorCount: errors.length
    };

    setAnalysis(analysisResult);
  };

  const exampleText = "Okay right now what is on my mind right now is you see everything that I speak to you right now the way we are talking right now everything that I'm speaking to you right now you transcribe everything word by word sentence by sentence so I was wondering can you use this to teach people for them to know for them to really know their English whether their grammar are good whether their sentences are good";

  const hasRecognitionSupport = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <MessageSquare className="w-10 h-10 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-800">English Speaking Coach</h1>
          </div>
          <p className="text-gray-600 text-lg">
            Speak naturally, watch your words appear, and improve your English through self-correction
          </p>
        </div>

        {/* Instructions */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            How It Works
          </h2>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="bg-indigo-50 p-4 rounded-lg">
              <div className="font-bold text-indigo-700 mb-2">1. Click Mic</div>
              <div className="text-sm text-gray-600">Start recording your voice</div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-lg">
              <div className="font-bold text-indigo-700 mb-2">2. Speak</div>
              <div className="text-sm text-gray-600">Talk naturally for 30-60 seconds</div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-lg">
              <div className="font-bold text-indigo-700 mb-2">3. Stop & Analyze</div>
              <div className="text-sm text-gray-600">See your errors and patterns</div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-lg">
              <div className="font-bold text-indigo-700 mb-2">4. Practice</div>
              <div className="text-sm text-gray-600">Repeat the corrected version</div>
            </div>
          </div>
        </div>

        {!hasRecognitionSupport && (
          <div className="bg-red-50 border-2 border-red-300 rounded-xl p-4 mb-6">
            <p className="text-red-800 font-medium">
              ⚠️ Your browser doesn't support speech recognition. Please use Chrome, Edge, or Safari.
            </p>
          </div>
        )}

        {/* Recording Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Your Speech</h2>
            {isRecording && (
              <div className="flex items-center gap-2 text-red-600 animate-pulse">
                <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                <span className="font-medium">Recording...</span>
              </div>
            )}
          </div>

          <div className="bg-gray-50 p-4 rounded-lg border-2 border-gray-300 min-h-40 mb-4">
            {studentText ? (
              <p className="text-gray-700 whitespace-pre-wrap">{studentText}</p>
            ) : (
              <p className="text-gray-400 italic">Your transcribed speech will appear here as you speak...</p>
            )}
          </div>

          <div className="flex gap-3 flex-wrap">
            {!isRecording ? (
              <button
                onClick={startRecording}
                disabled={!hasRecognitionSupport}
                className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Mic className="w-5 h-5" />
                Start Speaking
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition font-semibold"
              >
                <Square className="w-5 h-5" />
                Stop Recording
              </button>
            )}

            {studentText && !isRecording && (
              <>
                <button
                  onClick={() => analyzeText(studentText)}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-semibold"
                >
                  Analyze My Speech
                </button>
                <button
                  onClick={() => {
                    setStudentText('');
                    setAnalysis(null);
                  }}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold"
                >
                  Clear
                </button>
              </>
            )}

            {!studentText && !isRecording && (
              <button
                onClick={() => {
                  setStudentText(exampleText);
                  analyzeText(exampleText);
                }}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold"
              >
                Try Example
              </button>
            )}
          </div>
        </div>

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-6">
            {/* Original Speech */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <MessageSquare className="w-6 h-6 text-gray-600" />
                Your Original Speech
              </h2>
              <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-gray-400">
                <p className="text-gray-700 italic">{analysis.original}</p>
              </div>
            </div>

            {/* Patterns Identified */}
            {analysis.patterns.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                  Your Speaking Patterns
                </h2>
                <div className="flex flex-wrap gap-2">
                  {analysis.patterns.map((pattern, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-orange-100 text-orange-800 rounded-full text-sm font-medium"
                    >
                      {pattern}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Errors & Corrections */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <AlertCircle className="w-6 h-6 text-red-600" />
                Areas for Improvement ({analysis.errors.length} found)
              </h2>
              <div className="space-y-4">
                {analysis.errors.length > 0 ? (
                  analysis.errors.map((error, idx) => (
                    <div key={idx} className="border-l-4 border-red-400 bg-red-50 p-4 rounded-r-lg">
                      <div className="flex items-start gap-3">
                        <div className="flex-1">
                          <div className="font-semibold text-red-800 mb-1">{error.type}</div>
                          <div className="text-sm text-gray-700 mb-2">
                            <span className="font-medium">Issue:</span> <span className="line-through">{error.original}</span>
                          </div>
                          <div className="text-sm text-gray-700 mb-2">
                            <span className="font-medium">Better:</span> <span className="text-green-700 font-medium">{error.correction}</span>
                          </div>
                          <div className="text-sm text-gray-600 italic">{error.explanation}</div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
                    <p className="text-green-800 font-medium">Great job! No major errors detected. Keep practicing!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Corrected Version */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <CheckCircle className="w-6 h-6 text-green-600" />
                Improved Version
              </h2>
              <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500 mb-4">
                <p className="text-gray-800 font-medium">{analysis.corrected}</p>
              </div>
              <div className="bg-indigo-50 p-4 rounded-lg">
                <h3 className="font-semibold text-indigo-900 mb-2">📢 Practice Steps:</h3>
                <ol className="list-decimal list-inside space-y-2 text-gray-700">
                  <li>Read the improved version out loud slowly</li>
                  <li>Repeat it 3 times focusing on correct grammar</li>
                  <li>Record yourself saying it again and compare</li>
                  <li>Notice how the corrected version sounds more natural</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Footer Tips */}
        {!analysis && !isRecording && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-3">💡 Pro Tips</h3>
            <ul className="space-y-2 text-gray-600">
              <li>• Speak clearly and at a natural pace</li>
              <li>• Talk for 30-60 seconds about any topic you like</li>
              <li>• Don't worry about mistakes - that's what we're here to fix!</li>
              <li>• Try topics like: your day, your hobbies, your goals, or your opinions</li>
              <li>• The more you practice, the better you'll become!</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}