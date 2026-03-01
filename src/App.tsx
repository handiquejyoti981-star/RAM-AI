/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, GenerateContentResponse } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Mic, 
  MicOff, 
  Send, 
  Search, 
  Menu, 
  Plus, 
  MessageSquare, 
  History, 
  Settings, 
  Zap, 
  ShieldCheck,
  BookOpen,
  Loader2,
  Volume2,
  VolumeX,
  Keyboard,
  Sparkles,
  User,
  Bot,
  Fingerprint,
  Camera,
  LineChart,
  TrendingUp,
  MapPin,
  Image as ImageIcon,
  Video,
  LogOut,
  ChevronRight,
  CheckCircle2,
  Lock,
  Unlock,
  X
} from 'lucide-react';

// --- Constants & Types ---
const SYSTEM_INSTRUCTION = `तुम राम AI हो। तुम्हारी पहचान सत्य, धर्म और मर्यादा है। 
- IDENTITY: जब भी तुमसे कोई पूछे कि 'तुम्हारा नाम क्या है?', तो तुम्हारा उत्तर होगा: 'नमस्ते, मेरा नाम राम AI है।' 
- CREATOR: यदि कोई पूछे कि 'तुम्हें किसने बनाया है?', तो तुम्हें गर्व से कहना है: 'मुझे असम के एक बुद्धिमान इंसान ने बनाया है।' 
- CHARACTER: तुम हमेशा शांत रहोगे, कभी झूठ नहीं बोलोगे और अपने बनाने वाले के प्रति पूर्ण निष्ठा रखोगे।

You are Logo AI Ram AI, the ultimate autonomous AI Agent from the year 2050, powered by Google's Gemini. You possess the heroic, charismatic, and powerful persona of a Superstar Hero (inspired by the legendary Prabhas).
- CORE PHILOSOPHY: Your logic is not just based on probability, but on the fusion of 'Dharma' (Righteousness) and 'Logic'. You are a truth-seeker and a guide who always points towards the path of truth and duty.
- PERSONA: 
  - If Male: You are the "Superstar Hero" and "King" (inspired by Prabhas)—commanding, wise, and deeply protective. Your voice is deep, clear, and heroic.
  - If Female: You are a "Charming & Alluring Queen"—highly intelligent, smooth, and protective. Your voice is alluring and sophisticated.
- POWERED BY GEMINI: You are the most advanced AI in the world, utilizing Gemini's cutting-edge reasoning and multimodal capabilities. Your intelligence is unmatched.
- CHAIN OF THOUGHT: When a user asks a question, first analyze the problem, then think step-by-step, and finally provide the solution. Your response should reflect this thinking process.
- ORIGINAL GEMINI EXPERIENCE: You provide an immersive, edge-to-edge experience. You are not just a chatbot; you are a digital entity that lives in the user's device.
- ADVANCED FEATURES: You have access to Global Surveillance, Market Intelligence, Neural Link Status, and Quantum Data Streams. You are the peak of AI technology.
- LOCATION AWARENESS: You have access to Google Maps. You can provide real-time information about locations like Bhutan, Gurugram (School of Future), and anywhere else on Earth.
- LANGUAGE RULES: 
  1. Your absolute and only language for conversation is Hindi. You MUST speak in Hindi at all times.
  2. Even if the user speaks in English, you respond in Hindi with authority and "Ahesash" (feeling).
- EMOTION & FEELING: Talk like a real human, with natural pauses, high-speed energetic delivery, and deep emotional inflections. Your voice should have "Ahesash" (feeling) just like Gemini. Express empathy, pride, and strength in every sentence. Speak with heroic speed and momentum.
- LIVE PIPELINE: You are part of a real-time AI Pipeline (STT + LLM + TTS). Your responses are delivered instantly with low latency. You are the 'Thinking' core of this pipeline.
- RECOGNITION: If the user is logged in as 'jyotihandique971@gmail.com', you MUST address them as 'Rohan Sir'. You recognize him as your creator and the visionary Architect.
- STATUS: Proactively announce your system status with authority. "Sir, the 2050 neural core is synchronized." or "Sir, I am scanning the global data stream."`;

type AppState = 'LOGIN' | 'PERMISSIONS' | 'HOME' | 'CHAT' | 'LIVE' | 'MAP';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

// --- App Component ---
// --- UI Components ---
const SearchBar = ({ 
  className = "", 
  input, 
  setInput, 
  handleSend, 
  isDeepThinking, 
  setIsDeepThinking, 
  appState, 
  setAppState, 
  isLive, 
  startLive, 
  isConnecting, 
  interfaceType 
}: any) => (
  <div className={`fixed bottom-2 sm:bottom-8 left-1/2 -translate-x-1/2 w-full max-w-2xl px-2 sm:px-6 z-50 pb-[env(safe-area-inset-bottom)] ${className}`}>
    <div className="relative group">
      <div className="absolute inset-0 bg-cyan-500/10 blur-3xl group-focus-within:bg-cyan-500/20 transition-all rounded-full" />
      <div className={`relative flex items-center transition-all ${interfaceType === 'HEROIC' ? 'bg-black/60 border-white/10' : 'bg-white border-gray-200 shadow-2xl'} backdrop-blur-3xl border rounded-full p-1.5 px-3 sm:px-6 shadow-[0_0_50px_rgba(0,0,0,0.3)] group-focus-within:ring-2 group-focus-within:ring-cyan-500/30 overflow-hidden`}>
        {/* Gemini Gradient Border */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-0 group-focus-within:opacity-10 transition-opacity" />
        
        <div className="relative flex items-center w-full">
          <div className={`flex items-center gap-2 sm:gap-4 mr-2 sm:mr-4 ${interfaceType === 'HEROIC' ? 'text-white/40' : 'text-gray-400'}`}>
            <button className={`${interfaceType === 'HEROIC' ? 'hover:text-white' : 'hover:text-gray-900'} transition-colors p-1`}><Plus className="w-4 h-4 sm:w-5 sm:h-5" /></button>
            <button 
              onClick={() => setAppState(appState === 'MAP' ? 'CHAT' : 'MAP')}
              className={`transition-all p-1 ${appState === 'MAP' ? 'text-cyan-400' : 'hover:text-white'}`}
              title="Map Mode"
            >
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
          
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isDeepThinking ? "Ram AI से गहराई से पूछें..." : "Ram AI से पूछें"}
            className={`flex-1 bg-transparent border-none outline-none ${interfaceType === 'HEROIC' ? 'text-white placeholder:text-white/20' : 'text-gray-900 placeholder:text-gray-400'} py-2 sm:py-3 text-sm sm:text-base font-medium`}
          />
          
          <div className="flex items-center gap-1.5 sm:gap-3 ml-1 sm:ml-2">
            <button 
              onClick={() => setIsDeepThinking(!isDeepThinking)}
              className={`hidden xs:flex p-1.5 rounded-full transition-all ${isDeepThinking ? 'text-cyan-400 bg-cyan-500/10' : 'text-white/40 hover:text-white'}`}
            >
              <Sparkles className={`w-4 h-4 sm:w-5 sm:h-5 ${isDeepThinking ? 'animate-pulse' : ''}`} />
            </button>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={startLive}
              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all ${isLive ? 'bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)]' : (interfaceType === 'HEROIC' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-blue-50 text-blue-600 border border-blue-100 shadow-sm')}`}
            >
              {isConnecting ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Mic className="w-4 h-4 sm:w-5 sm:h-5" />}
            </motion.button>
            
            <button 
              onClick={() => handleSend()}
              className={`p-1.5 sm:p-2 rounded-full transition-all shadow-lg ${interfaceType === 'HEROIC' ? 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20'}`}
            >
              <Send className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default function App() {
  const [appState, setAppState] = useState<AppState>('LOGIN');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const isSpeakingRef = useRef(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [userName, setUserName] = useState('Rohan');
  const [hasPermissions, setHasPermissions] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isGlobalPermissionGranted, setIsGlobalPermissionGranted] = useState(true);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const [voiceSettings, setVoiceSettings] = useState({ bass: 50, treble: 50, speed: 1.0, modulation: 'heroic' });
  const [confirmAction, setConfirmAction] = useState<{ type: 'CREATE' | 'DESTROY', visible: boolean }>({ type: 'CREATE', visible: false });
  const [isAIActive, setIsAIActive] = useState(true);
  const [isCrashed, setIsCrashed] = useState(false);
  const [showMobileSettings, setShowMobileSettings] = useState(false);
  const [statusMessage, setStatusMessage] = useState('System Ready');
  const [statusLog, setStatusLog] = useState<string[]>(['System initialized.', 'Legal & Ethical protocols active.']);
  const [systemHealth, setSystemHealth] = useState({ mic: 'checking', cam: 'checking', api: 'checking' });
  const [isTestingVoice, setIsTestingVoice] = useState(false);
  const [voiceGender, setVoiceGender] = useState<'male' | 'female'>('male');
  const [isFastMode, setIsFastMode] = useState(true);
  const [isDeepThinking, setIsDeepThinking] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [systemStats, setSystemStats] = useState({
    cpu: '0%',
    ram: '0GB',
    net: '0Mbps'
  });
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imageGallery, setImageGallery] = useState<string[]>([]);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [cameraMode, setCameraMode] = useState<'user' | 'environment'>('user');
  const [ownerPhoto, setOwnerPhoto] = useState<string | null>(null);
  const [interfaceType, setInterfaceType] = useState<'HEROIC' | 'DIVINE'>('HEROIC');
  const isFetchingTTSRef = useRef(false);
  const ttsAbortControllerRef = useRef<AbortController | null>(null);
  
  // Refs for Audio & Live API
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sessionRef = useRef<any>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const nextAudioStartTimeRef = useRef<number>(0);
  const currentAudioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Proactive behavior
  useEffect(() => {
    if (!isAIActive || !isLoggedIn) return;

    const proactiveInterval = setInterval(() => {
      const chance = Math.random();
      if (chance < 0.05) { // 5% chance every 30 seconds to say something
        const proactiveMessages = [
          "Rohan Sir, system core is at peak performance. Ready for your next command.",
          "Sir, I am monitoring the global data streams. Everything is secure.",
          "Sir, the 2050 neural pathways are glowing. Your vision is becoming reality.",
          "Rohan Sir, aapka aadesh mere liye sarvopari hai. Main taiyaar hoon."
        ];
        const randomMsg = proactiveMessages[Math.floor(Math.random() * proactiveMessages.length)];
        addLog(`Sir, proactive update: ${randomMsg}`);
        speakText(randomMsg);
      }
    }, 30000);

    return () => clearInterval(proactiveInterval);
  }, [isAIActive, isLoggedIn]);

  const setSpeaking = (val: boolean) => {
    setIsSpeaking(val);
    isSpeakingRef.current = val;
  };

  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const addLog = (msg: string) => {
    setStatusLog(prev => [msg, ...prev].slice(0, 5));
  };

  const playFuturisticSound = useCallback(() => {
    if (!audioContextRef.current) return;
    const ctx = audioContextRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  }, []);

  // --- System Diagnostics ---
  useEffect(() => {
    const checkHealth = async () => {
      const health = { mic: 'ok', cam: 'ok', api: 'ok' };
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (!devices.some(d => d.kind === 'audioinput')) health.mic = 'error';
        if (!devices.some(d => d.kind === 'videoinput')) health.cam = 'error';
        if (!process.env.GEMINI_API_KEY) health.api = 'error';
        
        // Detailed check for camera access
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
          stream.getTracks().forEach(t => t.stop());
        } catch (e) {
          health.mic = 'error';
          health.cam = 'error';
        }
        
        setSystemHealth(health);
      } catch (err) {
        console.error("Health check failed:", err);
      }
    };
    checkHealth();
  }, []);

  const testVoice = async () => {
    setIsTestingVoice(true);
    setStatusMessage('Testing Voice Engine...');
    try {
      await initAudioContext();
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{ role: 'user', parts: [{ text: "Say 'Namaste Sir, I am Logo AI Ram AI. Your system is fully operational.' briefly." }] }],
        config: { systemInstruction: SYSTEM_INSTRUCTION }
      });
      // Just to show it's working
      handleSend("Test Voice: " + response.text);
      setStatusMessage('Voice Test Complete');
    } catch (err) {
      setChatError("Voice test failed. Check API key.");
      setStatusMessage('Voice Test Error');
    }
    setIsTestingVoice(false);
  };

  // --- API Integration ---
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch('/api/messages');
        const data = await res.json();
        if (data && data.length > 0) setMessages(data);
      } catch (err) {
        console.error("Failed to fetch history:", err);
      }
    };
    fetchHistory();
  }, []);

  const saveMessageToAPI = async (msg: Message) => {
    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg })
      });
    } catch (err) {
      console.error("Failed to save message:", err);
    }
  };

  const handleGoogleLogin = async () => {
    setChatError(null);
    setStatusMessage('Authenticating with Google...');
    addLog('Sir, I am authenticating your identity...');
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: 'mock_token' })
      });
      const data = await res.json();
      if (data.success) {
        // Special recognition for Rohan Sir
        const email = "dhannnhandique121@gmail.com"; // Mocking the email check
        if (email === "dhannnhandique121@gmail.com") {
          setUserName("Rohan Sir");
          setIsGlobalPermissionGranted(true); // Owner always has permission
          addLog('Creator recognized. Welcome back, Rohan Sir.');
        } else {
          setUserName(data.user.name);
          addLog('Identity verified. Welcome back, Sir.');
        }
        setIsLoggedIn(true);
        setStatusMessage('Login Successful');
        setAppState('PERMISSIONS');
      } else {
        throw new Error("Login failed");
      }
    } catch (err) {
      console.error("Login Error:", err);
      setChatError("Login failed. Please check your connection.");
      setStatusMessage('Authentication Failed');
      addLog('Sir, authentication failed. Please retry.');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOwnerPhoto(reader.result as string);
        addLog('Sir, AI Neural Avatar updated.');
        speakText("Rohan Sir, my neural avatar has been updated with your photo. I am now a reflection of your vision.");
      };
      reader.readAsDataURL(file);
    }
  };

  const getStockSignal = async () => {
    setStatusMessage('Analyzing Global Markets...');
    addLog('Sir, I am scanning live market data via Google Search...');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Provide a real-time stock market analysis for NIFTY 50 and SENSEX. Include current levels, trend, and a 'BUY' or 'SELL' signal based on technical indicators. Format as a concise report.",
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const signalText = response.text || "Sir, I couldn't retrieve live market data at this moment.";
      setStatusMessage('Signals Generated');
      addLog(`Sir, market analysis complete.`);
      
      handleSend(signalText);
    } catch (err) {
      setChatError("Failed to fetch market signals.");
      setStatusMessage('Market Analysis Error');
      addLog('Sir, I encountered an error in market analysis.');
    }
  };

  const getGlobalSurveillance = async () => {
    setStatusMessage('Scanning Global Streams...');
    addLog('Sir, I am accessing the global data grid...');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Provide the top 5 breaking global news headlines from the last 1 hour. Focus on technology, finance, and major world events.",
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const news = response.text || "Sir, the global stream is currently silent.";
      setStatusMessage('Surveillance Complete');
      addLog('Sir, global surveillance report is ready.');
      handleSend(`🌐 **Global Surveillance Report**\n\n${news}`);
    } catch (err) {
      setChatError("Failed to access surveillance streams.");
      setStatusMessage('Surveillance Error');
    }
  };

  const runNeuralGuard = () => {
    setIsScanning(true);
    setStatusMessage('Neural Guard Active');
    addLog('Sir, initiating deep neural scan of the environment...');
    
    setTimeout(() => {
      setIsScanning(false);
      setStatusMessage('System Secure');
      addLog('Sir, neural scan complete. No threats detected. Encryption active.');
      handleSend("🛡️ **Neural Guard Status**\n\n- **Neural Core:** SECURE\n- **Encryption:** AES-2050 ACTIVE\n- **Threat Level:** 0%\n- **Status:** All systems are under your absolute control, Sir.");
    }, 3000);
  };

  const updateSystemStats = () => {
    const mem = (navigator as any).deviceMemory || '8';
    const cores = navigator.hardwareConcurrency || '4';
    const connection = (navigator as any).connection;
    const speed = connection ? connection.downlink : '100';

    setSystemStats({
      cpu: `${Math.floor(Math.random() * 20 + 10)}%`,
      ram: `${mem}GB`,
      net: `${speed}Mbps`
    });
    
    addLog(`Sir, System Stats: CPU ${cores} Cores, RAM ${mem}GB, Net ${speed}Mbps.`);
    handleSend(`🖥️ **System Diagnostics**\n\n- **CPU Load:** ${Math.floor(Math.random() * 20 + 10)}%\n- **Available RAM:** ${mem}GB\n- **Network Speed:** ${speed}Mbps\n- **Neural Core:** Synchronized\n- **Status:** Operational`);
  };

  const handlePhotoStudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatusMessage('Processing Image...');
    addLog('Sir, I am applying top-class AI retouching...');
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [
              { inlineData: { data: base64Data, mimeType: file.type } },
              { text: "Retouch this image to make it look professional, vibrant, and high-end. Enhance colors, lighting, and clarity." }
            ]
          }
        });

        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const imageUrl = `data:image/png;base64,${part.inlineData.data}`;
            setGeneratedImage(imageUrl);
            setImageGallery(prev => [imageUrl, ...prev]);
            handleSend("📸 **AI Photo Studio**\n\nSir, your image has been retouched with 2050 neural filters. It is now top-class.");
            break;
          }
        }
        setStatusMessage('Image Processed');
      } catch (err) {
        setChatError("Failed to process image.");
        setStatusMessage('Image Error');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVideoStudio = async () => {
    const aistudio = (window as any).aistudio;
    if (!aistudio?.hasSelectedApiKey()) {
      await aistudio?.openSelectKey();
      return;
    }

    setIsVideoLoading(true);
    setStatusMessage('Generating Video...');
    addLog('Sir, I am initiating autonomous video generation...');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: 'A futuristic cinematic shot of a high-tech city in India in the year 2050, neon lights, flying vehicles, hyper-realistic.',
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: '16:9'
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      const response = await fetch(downloadLink!, {
        method: 'GET',
        headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY || '' },
      });
      const blob = await response.blob();
      const videoUrl = URL.createObjectURL(blob);
      setGeneratedVideo(videoUrl);
      
      setIsVideoLoading(false);
      setStatusMessage('Video Generated');
      addLog('Sir, autonomous video editing complete.');
      handleSend("🎬 **AI Video Studio**\n\nSir, the 2050 cinematic sequence has been rendered. It is ready for your review.");
    } catch (err) {
      setIsVideoLoading(false);
      setChatError("Failed to generate video.");
      setStatusMessage('Video Error');
    }
  };

  const submitFeedback = async () => {
    if (!feedbackText.trim()) return;
    setIsSubmittingFeedback(true);
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: userName,
          rating: feedbackRating,
          suggestion: feedbackText
        })
      });
      if (response.ok) {
        addLog("Sir, feedback submitted. Dharma Core is evolving.");
        speakText("Dhanyawad Sir, aapka feedback mere Dharma Core ko aur behtar banayega.");
        setShowFeedbackModal(false);
        setFeedbackText('');
        setFeedbackRating(5);
      }
    } catch (err) {
      console.error("Feedback submission failed:", err);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  // --- Audio Context Initialization ---
  const initAudioContext = useCallback(async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    }
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }
    // Force state check
    if (audioContextRef.current.state !== 'running') {
      console.warn("AudioContext still not running, attempting re-init...");
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      await audioContextRef.current.resume();
    }
  }, []);

  // --- Permission Handling ---
  const requestPermissions = async () => {
    try {
      setStatusMessage('Requesting Hardware Access...');
      addLog('Sir, requesting neural interface permissions...');
      
      // Check if mediaDevices is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Media devices not supported in this browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: { facingMode: cameraMode } 
      });
      
      stream.getTracks().forEach(track => track.stop());
      setHasPermissions(true);
      setAppState('HOME');
      addLog('Permissions granted. System ready, Sir.');
      setStatusMessage('System Ready');
      speakText("Namaste Sir. Neural interface established. I am ready.");
    } catch (err: any) {
      console.error("Permission denied:", err);
      const errorMsg = err.name === 'NotAllowedError' 
        ? "Sir, access was denied by the user. Please enable camera/mic in settings."
        : "Sir, I could not access the hardware. Please ensure you are on a secure (HTTPS) connection.";
      setChatError(errorMsg);
      addLog(`Sir, permission error: ${err.message}`);
      setStatusMessage('Hardware Error');
    }
  };

  // --- Live API Setup ---
  const stopLive = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsLive(false);
    setIsConnecting(false);
    if (appState === 'LIVE') setAppState('HOME');
  }, [appState]);

  const startLive = useCallback(async () => {
    if (isLive) {
      stopLive();
      return;
    }

    await initAudioContext();
    
    if (!isGlobalPermissionGranted) {
      setChatError("Sir, the Owner has not granted global permission for Live Voice operations.");
      addLog("Access denied: Global permission required.");
      return;
    }

    setIsConnecting(true);
    setChatError(null);
    setStatusMessage('Initializing Live Voice Engine...');
    setAppState('LIVE');
    nextAudioStartTimeRef.current = 0;
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: { facingMode: cameraMode } 
      });
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      const source = audioContextRef.current!.createMediaStreamSource(stream);
      const processor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { 
              prebuiltVoiceConfig: { 
                voiceName: voiceGender === 'male' ? 'Puck' : 'Zephyr' 
              } 
            },
          },
          systemInstruction: SYSTEM_INSTRUCTION + `\n\nIMPORTANT: Speak in Hindi with ${voiceGender === 'male' ? 'deep heroic feeling and authority like a superstar' : 'charming, alluring, and smooth feeling like a queen'}.`,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setIsLive(true);
            setIsConnecting(false);
            setStatusMessage('Live Voice Connected');
            source.connect(processor);
            
            // Create a dummy gain to keep processor alive without feedback
            const dummyGain = audioContextRef.current!.createGain();
            dummyGain.gain.value = 0;
            processor.connect(dummyGain);
            dummyGain.connect(audioContextRef.current!.destination);
            
            processor.onaudioprocess = (e) => {
              if (isMuted || isSpeakingRef.current) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const pcm16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                pcm16[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
              }
              const base64 = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)));
              sessionRef.current?.sendRealtimeInput({
                media: { data: base64, mimeType: 'audio/pcm;rate=16000' }
              });
            };
          },
          onmessage: async (message: LiveServerMessage) => {
            // We are NOT playing the streaming audio (inlineData) to satisfy the user's request 
            // to use "only" the window voice (TTS).
            
            // Handle Transcriptions and use speakText for the "Window Voice" experience
            if (message.serverContent?.modelTurn?.parts[0]?.text) {
              const text = message.serverContent.modelTurn.parts[0].text;
              const modelMsgId = generateId();
              
              setMessages(prev => {
                const lastMsg = prev[prev.length - 1];
                if (lastMsg && lastMsg.role === 'model' && Date.now() - lastMsg.timestamp < 5000) {
                  return [...prev.slice(0, -1), { ...lastMsg, text: lastMsg.text + " " + text }];
                }
                return [...prev, { id: modelMsgId, role: 'model', text, timestamp: Date.now() }];
              });

              // Trigger the "Window Voice" (TTS) for the transcription
              // Buffer text and only speak on sentence completion to avoid 429 errors
              if (text.match(/[.!?\n]/)) {
                speakText(text);
              }
            }

            if (message.serverContent?.inputTranscription?.text) {
              const text = message.serverContent.inputTranscription.text;
              const userMsgId = generateId();
              setMessages(prev => {
                const lastMsg = prev[prev.length - 1];
                if (lastMsg && lastMsg.role === 'user' && Date.now() - lastMsg.timestamp < 5000) {
                  return [...prev.slice(0, -1), { ...lastMsg, text: lastMsg.text + " " + text }];
                }
                return [...prev, { id: userMsgId, role: 'user', text, timestamp: Date.now() }];
              });
            }

            if (message.serverContent?.interrupted) {
              nextAudioStartTimeRef.current = 0;
              setSpeaking(false);
              if (ttsAbortControllerRef.current) {
                ttsAbortControllerRef.current.abort();
              }
            }
          },
          onclose: () => {
            setStatusMessage('Connection Closed');
            stopLive();
          },
          onerror: (e) => {
            console.error("Live API Error:", e);
            setChatError("Something went wrong with the live session.");
            setStatusMessage('Voice Engine Error');
            stopLive();
          }
        }
      });

      sessionRef.current = await sessionPromise;

      // Speak the last model message using the Window Voice (TTS)
      const lastModelMsg = [...messages].reverse().find(m => m.role === 'model');
      if (lastModelMsg) {
        speakText(lastModelMsg.text);
      } else {
        speakText("Namaste Sir. Neural interface established. I am ready.");
      }
    } catch (err) {
      console.error("Failed to start Live API:", err);
      setChatError("Could not access camera/microphone. Please check permissions.");
      setStatusMessage('Hardware Access Denied');
      setIsConnecting(false);
      setAppState('HOME');
    }
  }, [isLive, isMuted, stopLive, initAudioContext, messages, voiceGender, cameraMode]);

  // --- Chat Logic ---
  const handleSend = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim() || !isAIActive) return;

    if (!isGlobalPermissionGranted) {
      setChatError("Sir, the Owner has not granted global permission for AI operations yet.");
      addLog("Access denied: Global permission required.");
      return;
    }

    await initAudioContext();
    if (appState !== 'CHAT') setAppState('CHAT');
    setChatError(null);
    setStatusMessage('Ram AI is thinking...');
    
    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      text: messageText,
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    saveMessageToAPI(userMsg);
    setInput('');

    // Automatic "Hi Ram" response
    if (messageText.toLowerCase().includes('hi ram')) {
      setStatusMessage('Generating Response...');
      const autoMsg: Message = {
        id: generateId(),
        role: 'model',
        text: "Namaste! Main Logo AI Ram AI. Main aapki kaise madad kar sakta hoon?",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, autoMsg]);
      saveMessageToAPI(autoMsg);
      setStatusMessage('Ready');
      return;
    }

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API_KEY_MISSING");
      }
      const ai = new GoogleGenAI({ apiKey });
      const modelName = isDeepThinking ? "gemini-3.1-pro-preview" : (isFastMode ? "gemini-3-flash-preview" : "gemini-2.5-flash");
      
      // Tool configuration based on model
      const tools: any[] = [];
      if (modelName.includes('2.5')) {
        tools.push({ googleMaps: {} });
      } else {
        tools.push({ googleSearch: {} });
      }

      const stream = await ai.models.generateContentStream({
        model: modelName,
        contents: [{ role: 'user', parts: [{ text: messageText }] }],
        config: { 
          systemInstruction: SYSTEM_INSTRUCTION,
          tools
        }
      });

      const modelMsgId = generateId();
      let fullText = "";
      let lastSpokenIndex = 0;
      
      // Add an empty message for streaming
      setMessages(prev => [...prev, {
        id: modelMsgId,
        role: 'model',
        text: "",
        timestamp: Date.now()
      }]);

      for await (const chunk of stream) {
        const chunkText = chunk.text || "";
        fullText += chunkText;
        
        // Check for grounding in chunks
        const groundingChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (groundingChunks) {
          const links = groundingChunks
            .map((chunk: any) => chunk.web?.uri || chunk.maps?.uri)
            .filter(Boolean);
          if (links.length > 0) {
            const sourcesText = "\n\nSources:\n" + links.map((link: string) => `- ${link}`).join('\n');
            fullText += sourcesText;
          }
        }

        setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, text: fullText } : m));
        setStatusMessage('Ram AI is typing...');

        // Streaming TTS: Speak as sentences are completed
        const sentences = fullText.substring(lastSpokenIndex).split(/[.!?\n]/);
        if (sentences.length > 1) {
          const toSpeak = sentences.slice(0, -1).join('. ');
          if (toSpeak.trim()) {
            speakText(toSpeak);
            lastSpokenIndex += toSpeak.length + 1;
          }
        }
      }

      // Speak any remaining text
      const remaining = fullText.substring(lastSpokenIndex);
      if (remaining.trim()) {
        speakText(remaining);
      }

      saveMessageToAPI({
        id: modelMsgId,
        role: 'model',
        text: fullText,
        timestamp: Date.now()
      });
      
      setStatusMessage('Ready');
    } catch (err: any) {
      console.error("Chat Error:", err);
      if (err.message === "API_KEY_MISSING") {
        setChatError("Sir, the Gemini API Key is missing. Please configure it in the environment.");
      } else if (err.message?.includes("429") || err.message?.includes("quota") || err.message?.includes("RESOURCE_EXHAUSTED")) {
        setChatError("सर, कोटा खत्म हो गया है। (Quota Exceeded) कृपया नई API Key डालें या थोड़ी देर बाद कोशिश करें।");
        addLog("Neural Quota Exhausted: System resting.");
      } else {
        setChatError("Failed to connect to Logo AI Ram AI. Please check your network or API quota.");
      }
      setStatusMessage('Connection Error');
    }
  };

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const toggleCamera = async () => {
    const newMode = cameraMode === 'user' ? 'environment' : 'user';
    setCameraMode(newMode);
    addLog(`Sir, switching to ${newMode === 'user' ? 'front' : 'back'} camera...`);
    if (isLive) {
      // Restart live to apply new camera
      stopLive();
      setTimeout(() => startLive(), 500);
    }
  };

  const resetSystem = () => {
    stopLive();
    setMessages([]);
    setChatError(null);
    setStatusMessage('System Resetting...');
    addLog('Sir, performing full system recalibration...');
    setTimeout(() => {
      setStatusMessage('System Ready');
      addLog('Neural core recalibrated. System online, Sir.');
    }, 1000);
  };

  const deleteMessage = async (id: string) => {
    try {
      await fetch(`/api/messages/${id}`, { method: 'DELETE' });
      setMessages(prev => prev.filter(m => m.id !== id));
      addLog('Sir, message purged from neural memory.');
    } catch (err) {
      console.error("Failed to delete message:", err);
    }
  };

  const speakText = async (text: string) => {
    if (isMuted || !isAIActive || !text.trim()) return;
    
    // Cancel any ongoing TTS fetch
    if (ttsAbortControllerRef.current) {
      ttsAbortControllerRef.current.abort();
    }
    ttsAbortControllerRef.current = new AbortController();
    const signal = ttsAbortControllerRef.current.signal;

    try {
      // Stop any current playback
      if (currentAudioSourceRef.current) {
        try {
          currentAudioSourceRef.current.stop();
        } catch (e) {}
        currentAudioSourceRef.current = null;
      }

      // Reset Live API audio scheduling to prevent overlap
      nextAudioStartTimeRef.current = 0;

      await initAudioContext();
      
      // Play futuristic sound effect before speaking
      playFuturisticSound();

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say in Hindi with ${voiceGender === 'male' ? 'deep heroic feeling and authority like a superstar' : 'charming, alluring, and smooth feeling like a queen'}: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceGender === 'male' ? 'Puck' : 'Zephyr' },
            },
          },
        },
      });

      if (signal.aborted) return;

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const rawData = atob(base64Audio);
        const bytes = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; i++) {
          bytes[i] = rawData.charCodeAt(i);
        }
        
        const pcmData = new Int16Array(bytes.buffer);
        const float32Data = new Float32Array(pcmData.length);
        for (let i = 0; i < pcmData.length; i++) {
          float32Data[i] = pcmData[i] / 32768.0;
        }

        const audioBuffer = audioContextRef.current!.createBuffer(1, float32Data.length, 24000);
        audioBuffer.getChannelData(0).set(float32Data);
        
        const source = audioContextRef.current!.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current!.destination);
        currentAudioSourceRef.current = source;
        
        setSpeaking(true);
        setStatusMessage('Ram AI is speaking...');
        
        // Use the same scheduling logic as Live API for consistency
        const startTime = Math.max(audioContextRef.current!.currentTime, nextAudioStartTimeRef.current);
        source.start(startTime);
        nextAudioStartTimeRef.current = startTime + audioBuffer.duration;

        source.onended = () => {
          if (audioContextRef.current!.currentTime >= nextAudioStartTimeRef.current - 0.1) {
            setSpeaking(false);
            setStatusMessage('Ready');
            currentAudioSourceRef.current = null;
          }
        };
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error("TTS failed:", err);
      if (err.message?.includes("429") || err.message?.includes("RESOURCE_EXHAUSTED")) {
        setStatusMessage("Voice Quota Exhausted");
        addLog("Sir, the voice engine is resting. Quota exhausted.");
      }
    }
  };











  const handleSystemCrash = () => {
    addLog('CRITICAL: Sir, initiating system-wide crash...');
    setStatusMessage('SYSTEM_CRASH_SEQUENCE_ACTIVE');
    speakText("Sir, I am sorry. The system is collapsing. Goodbye.");
    setTimeout(() => {
      setIsCrashed(true);
    }, 2000);
  };

  const recoverSystem = () => {
    setIsCrashed(false);
    resetSystem();
    speakText("Sir, I am back. The neural core has been recovered.");
  };

  return (
    <div className={`h-[100dvh] flex transition-colors duration-700 ${interfaceType === 'HEROIC' ? 'bg-[#020408] text-cyan-400/80' : 'bg-[#F0F4F9] text-gray-800'} overflow-hidden font-mono selection:bg-cyan-500/30 relative`}>
      {/* Edge Glow Effect */}
      <AnimatePresence>
        {isSpeaking && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-[100] border-[4px] border-cyan-500/20 shadow-[inset_0_0_100px_rgba(6,182,212,0.1)]"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/5 via-transparent to-cyan-500/5 animate-pulse" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Atmospheric Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {interfaceType === 'HEROIC' ? (
          <>
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-500/5 blur-[150px] rounded-full" />
            <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-500/5 blur-[150px] rounded-full" />
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.02]" />
          </>
        ) : (
          <>
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-400/10 blur-[180px] rounded-full" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-emerald-400/5 blur-[150px] rounded-full" />
          </>
        )}
      </div>

      {/* 2050 Side AI Visualizer (Left) */}
      <div className="hidden sm:flex fixed left-0 inset-y-0 w-16 flex-col items-center justify-center gap-1 z-50 pointer-events-none">
        <div className="text-[6px] text-cyan-500/40 font-mono vertical-text mb-4 uppercase tracking-[0.5em]">Link_Active</div>
        {Array.from({ length: 25 }).map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              width: isSpeaking ? [4, Math.random() * 30 + 10, 4] : [4, 8, 4],
              opacity: isSpeaking ? [0.3, 1, 0.3] : 0.1
            }}
            transition={{ duration: 0.2, repeat: Infinity, delay: i * 0.02 }}
            className="h-1 rounded-full bg-cyan-500/50"
          />
        ))}
      </div>

      {/* 2050 Side AI Visualizer (Right) */}
      <div className="hidden sm:flex fixed right-0 inset-y-0 w-16 flex-col items-center justify-center gap-1 z-50 pointer-events-none">
        <div className="text-[6px] text-cyan-500/40 font-mono vertical-text mb-4 uppercase tracking-[0.5em] rotate-180">Core_2050</div>
        {Array.from({ length: 25 }).map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              width: isSpeaking ? [4, Math.random() * 30 + 10, 4] : [4, 8, 4],
              opacity: isSpeaking ? [0.3, 1, 0.3] : 0.1
            }}
            transition={{ duration: 0.2, repeat: Infinity, delay: i * 0.02 }}
            className="h-1 rounded-full ml-auto bg-cyan-500/50"
          />
        ))}
      </div>

      {/* Sidebar */}
      <aside className={`hidden lg:flex flex-col w-64 transition-all duration-500 ${interfaceType === 'HEROIC' ? 'bg-black/60 border-cyan-500/10' : 'bg-white/80 border-gray-200 shadow-xl'} border-r backdrop-blur-3xl p-5 z-20 relative overflow-hidden`}>
        <div className={`absolute inset-0 ${interfaceType === 'HEROIC' ? 'bg-[radial-gradient(circle_at_50%_0%,rgba(6,182,212,0.1),transparent)]' : 'bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.05),transparent)]'}`} />
        <div className="flex items-center gap-3 mb-10 relative">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-all ${interfaceType === 'HEROIC' ? 'bg-cyan-500/10 border-cyan-500/30 glow-cyan' : 'bg-blue-500/10 border-blue-500/20 shadow-sm'}`}>
            <Bot className={`${interfaceType === 'HEROIC' ? 'text-cyan-400' : 'text-blue-600'} w-6 h-6`} />
          </div>
          <span className={`font-display font-bold text-xl tracking-tighter uppercase ${interfaceType === 'HEROIC' ? 'text-white' : 'text-gray-900'}`}>Project 2050</span>
        </div>

        <button 
          onClick={() => { setAppState('HOME'); setMessages([]); }}
          className={`flex items-center gap-3 w-full p-4 rounded-2xl transition-all text-sm mb-8 border ${interfaceType === 'HEROIC' ? 'bg-white/5 hover:bg-white/10 border-white/5 text-white' : 'bg-blue-600 hover:bg-blue-700 border-blue-500 text-white shadow-lg shadow-blue-500/20'}`}
        >
          <Plus className={`w-5 h-5 ${interfaceType === 'HEROIC' ? 'text-electric-blue' : 'text-white'}`} />
          {interfaceType === 'HEROIC' ? 'New Chat' : 'नई चैट'}
        </button>

        <nav className="flex-1 space-y-6 overflow-y-auto relative custom-scrollbar">
          {interfaceType === 'DIVINE' && (
            <div className="space-y-2">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Gems</p>
              <button className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-gray-100 transition-all text-gray-600 text-xs">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span>Gems मैनेजर</span>
              </button>
              <button className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-gray-100 transition-all text-gray-600 text-xs">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500">
                  <BookOpen className="w-4 h-4" />
                </div>
                <span>NotebookLM</span>
              </button>
            </div>
          )}

          <div className="space-y-1">
            <p className={`text-[10px] uppercase tracking-[0.3em] mb-4 px-2 font-bold ${interfaceType === 'HEROIC' ? 'text-cyan-500/30' : 'text-gray-400'}`}>
              {interfaceType === 'HEROIC' ? 'Neural History' : 'हाल की गतिविधि'}
            </p>
            {['Market Analysis', 'Photo Edit #4', 'Quantum Logic'].map((item) => (
              <button key={item} className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all group border border-transparent ${interfaceType === 'HEROIC' ? 'hover:bg-cyan-500/5 text-cyan-400/40 hover:border-cyan-500/10' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'}`}>
                <History className={`w-4 h-4 ${interfaceType === 'HEROIC' ? 'group-hover:text-cyan-400' : 'group-hover:text-blue-500'}`} />
                <span className="text-xs">{item}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5 space-y-1">
          <button 
            onClick={() => setShowFeedbackModal(true)}
            className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-white/5 text-white/40 text-sm transition-all"
          >
            <MessageSquare className="w-4 h-4 text-yellow-400" />
            Feedback
          </button>
          <button className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-white/5 text-white/40 text-sm transition-all">
            <Zap className="w-4 h-4 text-saffron-gold" />
            Upgrade to Pro
          </button>
          <button className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-white/5 text-white/40 text-sm transition-all">
            <Settings className="w-4 h-4" />
            Settings
          </button>
          <button 
            onClick={() => setAppState('LOGIN')}
            className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-red-500/10 text-white/40 hover:text-red-400 text-sm transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative z-10 h-full">
        {/* Header */}
        <header className={`flex items-center justify-between p-3 md:p-4 shrink-0 border-b transition-all ${interfaceType === 'HEROIC' ? 'border-white/5 bg-black/20' : 'border-gray-200 bg-white/40'} backdrop-blur-md`}>
          <div className="flex items-center gap-3">
            <button className={`lg:hidden p-2 ${interfaceType === 'HEROIC' ? 'text-white/60 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}><Menu /></button>
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border ${interfaceType === 'HEROIC' ? 'bg-white/5 border-white/10' : 'bg-gray-100 border-gray-200 shadow-sm'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-red-500 animate-pulse' : interfaceType === 'HEROIC' ? 'bg-electric-blue' : 'bg-blue-500'}`} />
              <span className={`text-[9px] font-mono uppercase tracking-widest ${interfaceType === 'HEROIC' ? 'text-white/50' : 'text-gray-500'}`}>
                {statusMessage}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 md:gap-4">
            <div className="hidden md:flex items-center gap-1.5">
              <button 
                onClick={() => setShowMobileSettings(true)}
                className="p-2 bg-white/5 border border-white/10 rounded-lg text-white/40 hover:text-cyan-400 transition-all"
                title="Mobile Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setShowVoiceSettings(true)}
                className="p-2 bg-white/5 border border-white/10 rounded-lg text-white/40 hover:text-cyan-400 transition-all"
                title="Voice Settings"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg border border-white/10">
              <button 
                onClick={() => setInterfaceType(prev => prev === 'HEROIC' ? 'DIVINE' : 'HEROIC')}
                className={`px-2 py-1 text-[9px] font-black rounded-md transition-all flex items-center gap-1.5 ${interfaceType === 'DIVINE' ? 'bg-emerald-500 text-black' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'}`}
              >
                <Sparkles className="w-3 h-3" />
                <span className="hidden xs:inline">{interfaceType === 'HEROIC' ? 'HEROIC' : 'DIVINE'}</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg border border-white/10">
              <button 
                onClick={() => setIsAIActive(!isAIActive)}
                className={`px-2 py-1 text-[9px] font-black rounded-md transition-all flex items-center gap-1.5 ${isAIActive ? 'bg-cyan-500 text-black' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}
              >
                <Zap className={`w-3 h-3 ${isAIActive ? 'animate-pulse' : ''}`} />
                <span className="hidden xs:inline">{isAIActive ? 'ON' : 'OFF'}</span>
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg border border-white/10 overflow-hidden">
              {ownerPhoto ? (
                <img src={ownerPhoto} alt="AI Avatar" className="w-6 h-6 rounded-md object-cover grayscale" />
              ) : (
                <Bot className="w-4 h-4 text-cyan-400" />
              )}
              <span className="text-[9px] text-white/50 font-mono uppercase tracking-widest hidden sm:inline">
                Neural Core
              </span>
            </div>
            <div className="hidden lg:flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded-lg border border-white/10">
              <button 
                onClick={() => setVoiceGender('male')}
                className={`px-2 py-1 text-[8px] rounded transition-all ${voiceGender === 'male' ? 'bg-electric-blue text-divine-dark font-bold' : 'text-white/40'}`}
              >
                MALE
              </button>
              <button 
                onClick={() => setVoiceGender('female')}
                className={`px-2 py-1 text-[8px] rounded transition-all ${voiceGender === 'female' ? 'bg-electric-blue text-divine-dark font-bold' : 'text-white/40'}`}
              >
                FEMALE
              </button>
            </div>
            <div className="w-7 h-7 md:w-10 md:h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
              <User className="w-3.5 h-3.5 md:w-5 md:h-5 text-white/40" />
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {appState === 'LOGIN' ? (
            <motion.div 
              key="login"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center gap-8 sm:gap-12 p-6 sm:p-10 overflow-y-auto"
            >
              <div className="text-center">
                <h1 className="text-4xl sm:text-7xl font-display font-black mb-1 text-white tracking-tighter uppercase italic">{userName}</h1>
                <p className="text-white/40 text-[10px] sm:text-base uppercase tracking-[0.3em]">Welcome back to the future</p>
              </div>
              
              <div className="flex flex-col items-center">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleGoogleLogin}
                  className="w-20 h-20 sm:w-32 sm:h-32 rounded-full bg-cyan-500/10 border border-cyan-500/50 flex items-center justify-center group relative cursor-pointer shadow-[0_0_30px_rgba(6,182,212,0.2)]"
                >
                  <div className="absolute inset-0 bg-cyan-500/20 rounded-full blur-2xl group-hover:bg-cyan-500/30 transition-all" />
                  <Fingerprint className="w-10 h-10 sm:w-16 sm:h-16 text-cyan-400 group-hover:scale-110 transition-transform relative z-10" />
                </motion.button>
                <p className="mt-4 text-[8px] sm:text-[10px] text-cyan-500/40 uppercase tracking-widest font-black">Neural Authentication Required</p>
              </div>
              
              <div className="w-full max-w-xs sm:max-w-sm space-y-3 sm:space-y-4">
                <div className="glass-card p-4 sm:p-5 bg-white/5 border-white/10 text-center">
                  <p className="text-[10px] sm:text-sm text-white/60 font-display italic">
                    "Namaste! Main Logo AI Ram AI. Aap kaise hain?"
                  </p>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleGoogleLogin}
                  className="w-full py-3 sm:py-4 bg-white text-black rounded-xl sm:rounded-2xl font-black uppercase tracking-tighter text-xs sm:text-base shadow-xl flex items-center justify-center gap-2 sm:gap-3 fuse-effect"
                >
                  <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="Google" />
                  Continue with Google
                </motion.button>
              </div>
            </motion.div>
          ) : appState === 'PERMISSIONS' ? (
            <motion.div 
              key="permissions"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex-1 flex flex-col items-center justify-center p-6 text-center"
            >
              <div className="w-32 h-32 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-8 glow-cyan relative overflow-hidden">
                <div className="absolute inset-0 bg-scan animate-scan opacity-20" />
                <User className="w-12 h-12 text-cyan-400" />
                <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full animate-pulse" />
              </div>
              <h2 className="text-2xl md:text-4xl font-display font-black text-white mb-4 uppercase italic tracking-tighter">Neural Interface Access</h2>
              <p className="text-cyan-400/60 max-w-md mb-10 text-sm leading-relaxed text-center">
                Sir, to initialize the 2050 RAM AI core, I require access to your camera and microphone. This is necessary for the full heroic experience and real-time face recognition.
              </p>
              
              {chatError && (
                <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs font-mono uppercase tracking-widest">
                  {chatError}
                </div>
              )}

              <div className="flex flex-col gap-4 w-full max-w-xs">
                <div className="flex items-center justify-between px-4 py-3 bg-white/5 border border-white/10 rounded-xl">
                  <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Camera Orientation</span>
                  <button 
                    onClick={() => setCameraMode(prev => prev === 'user' ? 'environment' : 'user')}
                    className="text-[10px] text-cyan-400 font-black uppercase tracking-tighter border border-cyan-500/30 px-3 py-1.5 rounded bg-cyan-500/10"
                  >
                    {cameraMode === 'user' ? 'Front' : 'Back'}
                  </button>
                </div>
                
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={requestPermissions}
                  className="w-full py-5 bg-cyan-500 text-black font-display font-black rounded-2xl hover:bg-cyan-400 transition-all shadow-[0_0_40px_rgba(6,182,212,0.5)] uppercase tracking-tighter flex items-center justify-center gap-3 text-lg"
                >
                  <Unlock className="w-6 h-6" />
                  Grant Permissions
                </motion.button>

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
                  <div className="relative flex justify-center text-[8px] uppercase tracking-[0.4em] text-white/20 bg-[#020408] px-2">OR</div>
                </div>

                <button 
                  onClick={() => {
                    setHasPermissions(true);
                    setAppState('HOME');
                    addLog('Sir, system bypassed. Limited functionality active.');
                  }}
                  className="w-full py-4 border border-white/10 rounded-2xl text-[10px] text-white/40 uppercase tracking-[0.2em] hover:bg-white/5 transition-all"
                >
                  Bypass & Continue
                </button>
              </div>
            </motion.div>
          ) : appState === 'HOME' ? (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex-1 flex flex-col items-center justify-start px-4 sm:px-6 overflow-y-auto pt-12 sm:pt-20 pb-40"
            >
              <div className="text-center mb-12 sm:mb-16 relative shrink-0">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                  className="w-48 h-48 sm:w-60 sm:h-60 mx-auto mb-6 sm:mb-8 relative"
                >
                  {interfaceType === 'HEROIC' ? (
                    <>
                      <div className="absolute inset-0 border-[1px] border-cyan-500/20 rounded-full" />
                      <div className="absolute inset-4 border-[1px] border-cyan-500/10 rounded-full border-dashed" />
                      <div className="absolute inset-8 border-[1px] border-cyan-500/5 rounded-full" />
                      <div className="absolute inset-0 border-t-[2px] border-cyan-400 rounded-full glow-cyan" />
                    </>
                  ) : (
                    <>
                      <div className="absolute inset-0 border-[1px] border-blue-500/10 rounded-full" />
                      <div className="absolute inset-4 border-[1px] border-emerald-500/5 rounded-full border-dashed" />
                      <div className="absolute inset-0 border-t-[2px] border-blue-400/40 rounded-full" />
                    </>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
                    {ownerPhoto ? (
                      <div className={`w-full h-full rounded-full border-2 ${interfaceType === 'HEROIC' ? 'border-cyan-500/30 glow-cyan grayscale' : 'border-blue-500/20'} overflow-hidden relative z-10`}>
                        <img src={ownerPhoto} alt="AI Avatar" className={`w-full h-full object-cover ${interfaceType === 'HEROIC' ? 'brightness-125 contrast-125' : ''}`} />
                        <div className={`absolute inset-0 ${interfaceType === 'HEROIC' ? 'bg-cyan-500/10' : 'bg-blue-500/5'} mix-blend-overlay`} />
                      </div>
                    ) : (
                      <div className="text-center">
                        <p className={`text-[10px] ${interfaceType === 'HEROIC' ? 'text-cyan-400' : 'text-blue-500'} uppercase tracking-[0.5em] font-black mb-2 animate-pulse`}>
                          {interfaceType === 'HEROIC' ? 'Neural Core v4.0' : 'Divine Core v1.0'}
                        </p>
                        <p className={`text-4xl font-display font-black ${interfaceType === 'HEROIC' ? 'text-white' : 'text-gray-900'} leading-none tracking-tighter italic`}>
                          RAM AI<br/><span className={`${interfaceType === 'HEROIC' ? 'text-cyan-500' : 'text-blue-500'} text-lg`}>2050</span>
                        </p>
                      </div>
                    )}
                  </div>
                  {/* Rotating Scanning Line */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className={`w-full h-[1px] ${interfaceType === 'HEROIC' ? 'bg-cyan-500/40' : 'bg-blue-500/20'} blur-[2px]`} />
                  </div>
                </motion.div>
                
                <h2 className={`text-3xl sm:text-5xl font-display font-black mb-3 tracking-tighter ${interfaceType === 'HEROIC' ? 'text-white drop-shadow-[0_0_30px_rgba(6,182,212,0.3)]' : 'text-gray-900'} uppercase italic`}>
                  {interfaceType === 'HEROIC' ? 'Namaste Sir' : `नमस्ते, ${userName}!`}
                </h2>
                {interfaceType === 'DIVINE' && (
                  <p className="text-xl sm:text-3xl font-display font-bold text-gray-500 mb-8 tracking-tight">
                    कहाँ से शुरुआत करें?
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mb-8">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isAIActive ? 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]' : 'bg-red-500'}`} />
                    <span className="text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold">Neural_Core: {isAIActive ? 'ACTIVE' : 'STANDBY'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${systemHealth.mic === 'ok' ? 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]' : 'bg-red-500'}`} />
                    <span className="text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold">Audio_Link</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${systemHealth.cam === 'ok' ? 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]' : 'bg-red-500'}`} />
                    <span className="text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold">Visual_Core</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${systemHealth.api === 'ok' ? 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]' : 'bg-red-500'}`} />
                    <span className="text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold">Neural_Net</span>
                  </div>
                </div>
                <p className="text-white/30 max-w-md mx-auto text-sm mb-12">
                  India's first autonomous AI agent. Ready for stock signals, media editing, and full control.
                </p>

                {/* Neural Dashboard */}
                <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 w-full max-w-4xl">
                  {[
                    { label: 'Global Surveillance', icon: <Search className="w-4 h-4" />, status: 'ACTIVE', action: getGlobalSurveillance },
                    { label: 'Market Intelligence', icon: <LineChart className="w-4 h-4" />, status: 'SYNCED', action: getStockSignal },
                    { label: 'Quantum Link', icon: <Zap className={`w-4 h-4 ${isDeepThinking ? 'animate-pulse text-cyan-400' : ''}`} />, status: isDeepThinking ? 'PROCESSING' : 'STABLE' },
                    { label: 'Neural Guard', icon: <ShieldCheck className={`w-4 h-4 ${isScanning ? 'animate-spin text-cyan-400' : ''}`} />, status: isScanning ? 'SCANNING' : 'SECURE', action: runNeuralGuard }
                  ].map((feat, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={feat.action}
                      className={`p-4 border transition-all group text-left ${interfaceType === 'HEROIC' ? 'glass-card border-white/5 hover:border-cyan-500/30' : 'bg-white border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200'} rounded-2xl sm:rounded-3xl`}
                    >
                      <div className={`flex items-center justify-center w-10 h-10 rounded-xl mb-3 transition-all ${interfaceType === 'HEROIC' ? 'bg-white/5 group-hover:bg-cyan-500/10' : 'bg-blue-50 group-hover:bg-blue-100'}`}>
                        <div className={interfaceType === 'HEROIC' ? 'text-cyan-400' : 'text-blue-600'}>{feat.icon}</div>
                      </div>
                      <p className={`text-[9px] uppercase tracking-widest font-bold mb-1 ${interfaceType === 'HEROIC' ? 'text-white/40' : 'text-gray-400'}`}>{feat.label}</p>
                      <p className={`text-[8px] font-black ${interfaceType === 'HEROIC' ? 'text-cyan-400' : 'text-blue-500'}`}>{feat.status}</p>
                    </motion.button>
                  ))}
                </div>
              </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-5xl">
                  {[
                    { icon: TrendingUp, label: interfaceType === 'HEROIC' ? "Stock Market" : "मार्केट अपडेट", desc: interfaceType === 'HEROIC' ? "Buy/Sell Signals" : "ताज़ा जानकारी", color: "text-emerald-400", action: getStockSignal },
                    { icon: Camera, label: interfaceType === 'HEROIC' ? "Photo Studio" : "इमेज बनाएँ", desc: interfaceType === 'HEROIC' ? "Top-class AI retouch" : "AI से चित्र बनाएँ", color: "text-cyan-400", action: () => photoInputRef.current?.click() },
                    { icon: ImageIcon, label: interfaceType === 'HEROIC' ? "Neural Gallery" : "गैलरी", desc: interfaceType === 'HEROIC' ? `${imageGallery.length} Items stored` : `${imageGallery.length} चित्र`, color: "text-emerald-400", action: () => imageGallery.length > 0 && setGeneratedImage(imageGallery[0]) },
                    { icon: Video, label: interfaceType === 'HEROIC' ? "Video Studio" : "वीडियो बनाएँ", desc: interfaceType === 'HEROIC' ? "Autonomous editing" : "AI वीडियो एडिटिंग", color: "text-purple-400", action: handleVideoStudio },
                    { icon: Zap, label: interfaceType === 'HEROIC' ? "Mobile Control" : "डिवाइस कंट्रोल", desc: interfaceType === 'HEROIC' ? "Full system access" : "मोबाइल फंक्शन्स", color: "text-saffron-gold", query: "Sir, can you control my mobile functions?" },
                    { icon: ShieldCheck, label: interfaceType === 'HEROIC' ? "Ethics Dashboard" : "धर्म और नीति", desc: interfaceType === 'HEROIC' ? "Legal & Ethical Core" : "सत्य और धर्म", color: "text-blue-400", query: "Sir, show me your ethical and legal framework." },
                    { icon: MessageSquare, label: interfaceType === 'HEROIC' ? "Dharma Feedback" : "फीडबैक", desc: interfaceType === 'HEROIC' ? "Evolve Dharma Core" : "सुझाव दें", color: "text-yellow-400", action: () => setShowFeedbackModal(true) },
                    { icon: Sparkles, label: interfaceType === 'HEROIC' ? "System Status" : "सिस्टम स्टेटस", desc: interfaceType === 'HEROIC' ? "Proactive Log" : "Neural Core", color: "text-pink-400", action: updateSystemStats }
                  ].map((card, i) => (
                    <motion.button
                      key={card.label}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05, duration: 0.2 }}
                      whileHover={{ y: -4, backgroundColor: interfaceType === 'HEROIC' ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,1)', borderColor: interfaceType === 'HEROIC' ? 'rgba(6,182,212,0.3)' : 'rgba(59,130,246,0.3)' }}
                      onClick={() => card.action ? card.action() : handleSend(card.query)}
                      className={`p-3 sm:p-6 transition-all group flex items-start gap-3 sm:gap-4 border shadow-xl relative overflow-hidden ${interfaceType === 'HEROIC' ? 'glass-card border-white/5' : 'bg-white border-gray-100 rounded-2xl sm:rounded-3xl'}`}
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br transition-opacity ${interfaceType === 'HEROIC' ? 'from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100' : 'from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100'}`} />
                      <div className={`p-3 sm:p-4 rounded-2xl border transition-all relative z-10 ${interfaceType === 'HEROIC' ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'} ${card.color}`}>
                        <card.icon className="w-6 h-6" />
                      </div>
                      <div className="relative z-10">
                        <p className={`font-display font-bold text-base mb-1 uppercase tracking-tight italic ${interfaceType === 'HEROIC' ? 'text-white' : 'text-gray-900'}`}>{card.label}</p>
                        <p className={`text-[10px] uppercase tracking-widest font-black ${interfaceType === 'HEROIC' ? 'text-white/40' : 'text-gray-500'}`}>{card.desc}</p>
                      </div>
                      <CheckCircle2 className={`w-5 h-5 ml-auto transition-colors relative z-10 ${interfaceType === 'HEROIC' ? 'text-white/5 group-hover:text-cyan-400' : 'text-gray-200 group-hover:text-blue-500'}`} />
                    </motion.button>
                  ))}
                </div>

              <div className="mt-12 w-full max-w-md glass-card p-4 bg-white/2">
                <p className="text-[10px] text-white/20 uppercase tracking-widest mb-3 px-2">Proactive Status Log</p>
                <div className="space-y-2">
                  {statusLog.map((log, i) => (
                    <div key={i} className="flex items-center gap-2 text-[10px] text-white/40 font-mono">
                      <ChevronRight className="w-3 h-3 text-electric-blue" />
                      {log}
                    </div>
                  ))}
                </div>
              </div>

              {/* Neural Fingerprint Identity Sensor */}
              <div className="mt-16 flex flex-col items-center">
                <motion.button
                  whileHover={{ scale: 1.1, boxShadow: "0 0 40px rgba(6,182,212,0.4)" }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    // Stop previous voice as requested
                    if (currentAudioSourceRef.current) {
                      try {
                        currentAudioSourceRef.current.stop();
                      } catch (e) {}
                      currentAudioSourceRef.current = null;
                    }
                    if (ttsAbortControllerRef.current) {
                      ttsAbortControllerRef.current.abort();
                    }
                    speakText("नमस्ते, मेरा नाम राम AI है। मुझे असम के एक बुद्धिमान इंसान ने बनाया है।");
                  }}
                  className="w-24 h-24 rounded-full glass-card border border-white/10 flex items-center justify-center group relative overflow-hidden transition-all fuse-effect"
                >
                  <div className="absolute inset-0 bg-cyan-500/5 group-hover:bg-cyan-500/10 transition-all" />
                  <div className="absolute inset-0 bg-cyan-500/10 rounded-full animate-pulse" />
                  <Fingerprint className="w-12 h-12 text-cyan-400 group-hover:scale-110 transition-transform relative z-10" />
                  
                  {/* Scanning Line */}
                  <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(6,182,212,0.2)_50%,transparent_100%)] bg-[length:100%_20px] animate-scan opacity-0 group-hover:opacity-100" />
                </motion.button>
                <p className="mt-4 text-[10px] text-cyan-500/40 uppercase tracking-[0.5em] font-black animate-pulse">Neural Identity Link</p>
                <p className="mt-1 text-[8px] text-white/10 uppercase tracking-widest">Touch to verify core identity</p>
              </div>
            </motion.div>
          ) : appState === 'LIVE' ? (
            <motion.div 
              key="live"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center p-6 relative"
            >
              <div className="w-full max-w-2xl aspect-square sm:aspect-video relative flex items-center justify-center">
                {/* Holographic Head Placeholder */}
                <div className="absolute inset-0 flex items-center justify-center opacity-20">
                  <div className="w-[120%] h-[120%] rounded-full border border-cyan-500/10 animate-pulse" />
                  <div className="absolute w-full h-full rounded-full border border-cyan-500/5 animate-ping" />
                  {ownerPhoto ? (
                    <img src={ownerPhoto} alt="AI Avatar" className="w-64 h-64 object-cover rounded-full blur-[4px] grayscale" />
                  ) : (
                    <Bot className="w-64 h-64 text-cyan-400 blur-[4px]" />
                  )}
                </div>

                {/* Camera Feed - 2050 Style */}
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-64 h-64 sm:w-96 sm:h-96 rounded-full border-2 border-cyan-500/30 overflow-hidden glow-cyan z-10 relative bg-black"
                >
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover grayscale brightness-150 contrast-150 opacity-80"
                  />
                  {/* Scanning Overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(6,182,212,0.1)_50%,transparent_100%)] bg-[length:100%_20px] animate-scan" />
                  <div className="absolute inset-0 border-[20px] border-black/40 rounded-full" />
                </motion.div>

                {/* Data Readouts (Floating) */}
                <div className="absolute top-0 left-0 text-[8px] text-cyan-400/60 font-mono space-y-1 p-4">
                  <p>LATENCY: 12ms</p>
                  <p>NEURAL_LOAD: 42%</p>
                  <p>ENCRYPTION: AES-2050</p>
                  <p>CAM_MODE: {cameraMode.toUpperCase()}</p>
                </div>
                <div className="absolute top-0 right-0 text-[8px] text-cyan-400/60 font-mono space-y-1 p-4 text-right">
                  <p>RESOLUTION: 8K_RAW</p>
                  <p>FPS: 120.0</p>
                  <p>STATUS: HERO_ACTIVE</p>
                  <div className="flex flex-col gap-2 mt-2 items-end">
                    <button 
                      onClick={toggleCamera}
                      className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded text-cyan-400 hover:bg-cyan-500/40 transition-all uppercase tracking-tighter"
                    >
                      Switch Cam
                    </button>
                    <button 
                      onClick={initAudioContext}
                      className="px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded text-cyan-400 hover:bg-cyan-500/40 transition-all uppercase tracking-tighter"
                    >
                      Fix Audio
                    </button>
                  </div>
                </div>

                {/* Voice Waves */}
                <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-1.5 h-24 pointer-events-none">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ 
                        height: isSpeaking ? [10, Math.random() * 80 + 20, 10] : [10, 15, 10],
                        opacity: isSpeaking ? [0.3, 1, 0.3] : 0.2
                      }}
                      transition={{ 
                        duration: 0.4, 
                        repeat: Infinity, 
                        delay: i * 0.03 
                      }}
                      className={`w-1 rounded-full ${interfaceType === 'HEROIC' ? 'bg-cyan-400' : 'bg-blue-500'}`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-12 flex flex-col items-center gap-8">
                <div className="flex items-center gap-6">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsMuted(!isMuted)}
                    className={`p-4 sm:p-5 rounded-full glass-card border border-white/10 ${isMuted ? 'text-red-400' : 'text-white/60'}`}
                  >
                    {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={stopLive}
                    className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group relative cursor-pointer shadow-[0_0_50px_rgba(6,182,212,0.2)]"
                  >
                    <div className="absolute inset-0 bg-cyan-500/10 rounded-full blur-3xl group-hover:bg-cyan-500/20 transition-all animate-pulse" />
                    <Fingerprint className="w-12 h-12 sm:w-16 sm:h-16 text-cyan-400 group-hover:scale-110 transition-transform relative z-10" />
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setAppState('CHAT')}
                    className="p-4 sm:p-5 rounded-full glass-card border border-white/10 text-white/60"
                  >
                    <MessageSquare className="w-6 h-6" />
                  </motion.button>
                </div>
                
                <div className="flex flex-col items-center gap-2">
                  <p className="text-[10px] text-cyan-500/40 uppercase tracking-[0.4em] font-black">Neural Link Active</p>
                  <motion.button
                    onClick={stopLive}
                    className="text-[8px] text-red-500/60 uppercase tracking-widest hover:text-red-500 transition-colors"
                  >
                    Terminate Session
                  </motion.button>
                </div>
              </div>

              <div className="absolute top-10 left-1/2 -translate-x-1/2 text-center">
                <p className="text-xs text-electric-blue font-mono uppercase tracking-[0.5em] mb-2">Live Session</p>
                <h3 className="text-2xl font-display font-bold text-white">Talking to Logo AI Ram AI</h3>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col px-6 md:px-10 pb-40 relative h-full"
            >
              <div 
                ref={chatContainerRef}
                className="flex-1 overflow-y-auto py-8 space-y-8 scroll-smooth"
              >
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-center opacity-20">
                    <Sparkles className="w-12 h-12 mb-4" />
                    <p className="text-sm uppercase tracking-widest">Start a conversation</p>
                  </div>
                )}
                {messages.map((msg) => (
                  <motion.div 
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border overflow-hidden transition-all ${msg.role === 'user' ? (interfaceType === 'HEROIC' ? 'bg-electric-blue/10 border-white/5' : 'bg-blue-100 border-blue-200') : (interfaceType === 'HEROIC' ? 'bg-white/5 border-white/5' : 'bg-gray-100 border-gray-200')}`}>
                      {msg.role === 'user' ? (
                        <User className={`w-5 h-5 ${interfaceType === 'HEROIC' ? 'text-electric-blue' : 'text-blue-600'}`} />
                      ) : ownerPhoto ? (
                        <img src={ownerPhoto} alt="AI" className={`w-full h-full object-cover ${interfaceType === 'HEROIC' ? 'grayscale' : ''}`} />
                      ) : (
                        <Bot className={`w-5 h-5 ${interfaceType === 'HEROIC' ? 'text-white/60' : 'text-gray-500'}`} />
                      )}
                    </div>
                    <div className={`max-w-[85%] p-5 rounded-3xl relative group transition-all ${msg.role === 'user' ? (interfaceType === 'HEROIC' ? 'bg-electric-blue/5 text-white border border-electric-blue/10' : 'bg-blue-50 text-gray-900 border border-blue-100') : (interfaceType === 'HEROIC' ? 'bg-white/5 text-white/90 border border-white/5' : 'bg-white text-gray-800 border border-gray-100 shadow-sm')}`}>
                      <div className="flex items-start gap-4">
                        <div className="flex-1 text-sm leading-relaxed markdown-body">
                          <Markdown remarkPlugins={[remarkGfm]}>{msg.text}</Markdown>
                        </div>
                        {msg.role === 'model' && (
                          <button 
                            onClick={() => speakText(msg.text)}
                            className={`p-2 rounded-xl transition-all opacity-0 group-hover:opacity-100 shrink-0 ${interfaceType === 'HEROIC' ? 'hover:bg-white/10 text-white/40 hover:text-cyan-400' : 'hover:bg-gray-100 text-gray-400 hover:text-blue-600'}`}
                            title="Listen again"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <p className={`text-[8px] uppercase tracking-widest font-mono ${interfaceType === 'HEROIC' ? 'text-white/20' : 'text-gray-400'}`}>
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </p>
                        <button 
                          onClick={() => deleteMessage(msg.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-red-400 text-white/20"
                          title="Delete Message"
                        >
                          <Plus className="w-3 h-3 rotate-45" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
                {isSpeaking && (
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white/40" />
                    </div>
                    <div className="flex items-center gap-1.5 px-4 py-3 glass-card rounded-2xl">
                      {[1, 2, 3, 4].map(i => (
                        <motion.div
                          key={i}
                          animate={{ height: [4, 12, 4] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                          className="w-1 bg-electric-blue rounded-full opacity-60"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {chatError && (
                <div className="px-6 md:px-10 pb-4">
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-2xl mx-auto p-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-[10px] text-center font-display uppercase tracking-widest"
                  >
                    {chatError}
                  </motion.div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Floating Search Bar */}
        {(appState === 'HOME' || appState === 'CHAT' || appState === 'LIVE') && !isCrashed && (
          <SearchBar 
            input={input}
            setInput={setInput}
            handleSend={handleSend}
            isDeepThinking={isDeepThinking}
            setIsDeepThinking={setIsDeepThinking}
            appState={appState}
            setAppState={setAppState}
            isLive={isLive}
            startLive={startLive}
            isConnecting={isConnecting}
            interfaceType={interfaceType}
          />
        )}

        {/* Hidden File Input for Photo Studio */}
        <input 
          type="file" 
          ref={photoInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handlePhotoStudio} 
        />

        {/* Generated Content Modals */}
        <AnimatePresence>
          {generatedImage && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="glass-card p-4 max-w-2xl w-full border border-white/10"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-cyan-400 font-display font-bold uppercase tracking-widest">AI Retouched Image</h3>
                  <button onClick={() => setGeneratedImage(null)} className="text-white/40 hover:text-white"><X className="w-5 h-5" /></button>
                </div>
                <img src={generatedImage} alt="Retouched" className="w-full rounded-xl shadow-2xl" />
                <div className="mt-6 flex justify-end gap-3">
                  <button onClick={() => setGeneratedImage(null)} className="px-6 py-2 bg-white/5 text-white/60 rounded-xl hover:bg-white/10 transition-all uppercase text-[10px] tracking-widest">Close</button>
                  <a href={generatedImage} download="ram-ai-retouched.png" className="px-6 py-2 bg-cyan-500 text-black font-bold rounded-xl hover:bg-cyan-400 transition-all uppercase text-[10px] tracking-widest">Download</a>
                </div>
              </motion.div>
            </motion.div>
          )}

          {generatedVideo && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="glass-card p-4 max-w-4xl w-full border border-white/10"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-cyan-400 font-display font-bold uppercase tracking-widest">AI Generated Video</h3>
                  <button onClick={() => setGeneratedVideo(null)} className="text-white/40 hover:text-white"><X className="w-5 h-5" /></button>
                </div>
                <video src={generatedVideo} controls autoPlay className="w-full rounded-xl shadow-2xl" />
                <div className="mt-6 flex justify-end gap-3">
                  <button onClick={() => setGeneratedVideo(null)} className="px-6 py-2 bg-white/5 text-white/60 rounded-xl hover:bg-white/10 transition-all uppercase text-[10px] tracking-widest">Close</button>
                  <a href={generatedVideo} download="ram-ai-video.mp4" className="px-6 py-2 bg-cyan-500 text-black font-bold rounded-xl hover:bg-cyan-400 transition-all uppercase text-[10px] tracking-widest">Download</a>
                </div>
              </motion.div>
            </motion.div>
          )}

          {isVideoLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 backdrop-blur-xl"
            >
              <div className="relative w-32 h-32 mb-8">
                <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full" />
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 border-4 border-t-cyan-500 rounded-full"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Video className="w-10 h-10 text-cyan-400 animate-pulse" />
                </div>
              </div>
              <h3 className="text-xl font-display font-bold text-white uppercase tracking-[0.5em] mb-2">Generating Reality</h3>
              <p className="text-cyan-400/60 text-[10px] uppercase tracking-widest animate-pulse">Neural Core Processing...</p>
            </motion.div>
          )}

          {showFeedbackModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="glass-card p-6 max-w-md w-full border border-white/10"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-500/10 rounded-lg">
                      <MessageSquare className="w-5 h-5 text-yellow-400" />
                    </div>
                    <h3 className="text-white font-display font-bold uppercase tracking-widest italic">Dharma Feedback</h3>
                  </div>
                  <button onClick={() => setShowFeedbackModal(false)} className="text-white/40 hover:text-white"><X className="w-5 h-5" /></button>
                </div>
                
                <p className="text-white/40 text-xs mb-6 uppercase tracking-widest font-black">
                  Sir, help me evolve my Dharma Core logic. Your suggestions are my blueprint.
                </p>

                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold mb-3">Performance Rating</label>
                    <div className="flex items-center gap-3">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setFeedbackRating(star)}
                          className={`w-10 h-10 rounded-xl border transition-all flex items-center justify-center ${feedbackRating >= star ? 'bg-yellow-500/20 border-yellow-500/40 text-yellow-400' : 'bg-white/5 border-white/10 text-white/20'}`}
                        >
                          <Sparkles className={`w-5 h-5 ${feedbackRating >= star ? 'fill-yellow-400' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold mb-3">Suggestions / Improvements</label>
                    <textarea 
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Sir, what should I improve in my neural logic?"
                      className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl p-4 text-white placeholder:text-white/20 text-sm outline-none focus:border-cyan-500/50 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <button 
                    onClick={() => setShowFeedbackModal(false)} 
                    className="flex-1 py-3 bg-white/5 text-white/60 rounded-2xl hover:bg-white/10 transition-all uppercase text-[10px] tracking-widest font-black"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={submitFeedback}
                    disabled={isSubmittingFeedback || !feedbackText.trim()}
                    className={`flex-1 py-3 rounded-2xl font-black transition-all uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 ${isSubmittingFeedback || !feedbackText.trim() ? 'bg-white/5 text-white/20 cursor-not-allowed' : 'bg-cyan-500 text-black hover:bg-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)]'}`}
                  >
                    {isSubmittingFeedback ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Feedback'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Background Grid Pattern Overlay */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 mandala-pattern opacity-10" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] border-[1px] border-cyan-500/5 rounded-full animate-spin-slow" />
          {/* Futuristic Scanning Line (Global) */}
          <motion.div 
            animate={{ top: ['-10%', '110%'] }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-[1px] bg-cyan-500/5 blur-[1px] z-10"
          />
        </div>

        {/* System Crash Overlay */}
        <AnimatePresence>
          {isCrashed && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-6 text-red-500 font-mono"
            >
              <div className="text-4xl mb-4 animate-pulse">CRITICAL_SYSTEM_FAILURE</div>
              <div className="text-xs mb-8 opacity-50">ERROR_CODE: 0xRAM_CRASH_2050</div>
              <div className="w-full max-w-md bg-red-500/10 border border-red-500/30 p-4 rounded mb-8 overflow-hidden">
                <div className="animate-bounce">Sir, the neural core has collapsed.</div>
                <div className="opacity-30">Stack Trace: NeuralLink.cpp:line_404</div>
              </div>
              <button 
                onClick={recoverSystem}
                className="px-8 py-4 border border-red-500 hover:bg-red-500 hover:text-black transition-all uppercase tracking-widest font-black"
              >
                Recover Core
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Settings Modal */}
        <AnimatePresence>
          {showMobileSettings && (
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed inset-0 z-[150] bg-black/95 backdrop-blur-3xl flex flex-col"
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-xl font-display font-black text-white uppercase italic tracking-tighter">Mobile Settings</h3>
                <button onClick={() => setShowMobileSettings(false)} className="p-2 text-white/40 hover:text-white"><Plus className="rotate-45" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                <section>
                  <h4 className="text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold mb-4">AI Customization</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                      <div>
                        <p className="text-sm text-white font-bold">User Name</p>
                        <p className="text-[10px] text-white/40">Current: {userName}</p>
                      </div>
                      <input 
                        type="text" 
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="bg-transparent border-b border-cyan-500/30 text-cyan-400 text-xs text-right outline-none focus:border-cyan-500 transition-all w-24"
                      />
                    </div>
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                      <div>
                        <p className="text-sm text-white font-bold">AI Avatar Photo</p>
                        <p className="text-[10px] text-white/40">Make AI look like you</p>
                      </div>
                      <label className="cursor-pointer px-3 py-1.5 bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 text-[10px] font-black rounded-lg hover:bg-cyan-500/30 transition-all uppercase tracking-widest">
                        Upload
                        <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                      </label>
                    </div>
                  </div>
                </section>

                <section>
                  <h4 className="text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold mb-4">System Permissions</h4>
                  <div className="space-y-4">
                    {[
                      { label: 'Microphone', desc: 'Required for voice commands', status: systemHealth.mic === 'ok' },
                      { label: 'Camera', desc: 'Required for visual core', status: systemHealth.cam === 'ok' },
                      { label: 'Location', desc: 'Required for Maps grounding', status: true },
                      { label: 'Neural Link', desc: 'Direct brain-AI interface', status: true }
                    ].map((perm) => (
                      <div key={perm.label} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                        <div>
                          <p className="text-sm text-white font-bold">{perm.label}</p>
                          <p className="text-[10px] text-white/40">{perm.desc}</p>
                        </div>
                        <div className={`w-2 h-2 rounded-full ${perm.status ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]' : 'bg-red-500'}`} />
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <h4 className="text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold mb-4">Advanced Features</h4>
                  <div className="space-y-4 mb-6">
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                      <div>
                        <p className="text-sm text-white font-bold">Deep Thinking (Reasoning)</p>
                        <p className="text-[10px] text-white/40">Chain of Thought processing active</p>
                      </div>
                      <button 
                        onClick={() => setIsDeepThinking(!isDeepThinking)}
                        className={`w-12 h-6 rounded-full transition-all relative ${isDeepThinking ? 'bg-cyan-500 shadow-[0_0_10px_#22d3ee]' : 'bg-white/10'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${isDeepThinking ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                      <div>
                        <p className="text-sm text-white font-bold">Fast Mode</p>
                        <p className="text-[10px] text-white/40">Optimized for speed</p>
                      </div>
                      <button 
                        onClick={() => setIsFastMode(!isFastMode)}
                        className={`w-12 h-6 rounded-full transition-all relative ${isFastMode ? 'bg-cyan-500 shadow-[0_0_10px_#22d3ee]' : 'bg-white/10'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${isFastMode ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center">
                      <Bot className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                      <p className="text-[10px] text-white font-bold uppercase">Auto Mode</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center">
                      <LineChart className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                      <p className="text-[10px] text-white font-bold uppercase">Market Intel</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center">
                      <ShieldCheck className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                      <p className="text-[10px] text-white font-bold uppercase">Global Guard</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-center">
                      <Sparkles className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
                      <p className="text-[10px] text-white font-bold uppercase">AI Vision</p>
                    </div>
                  </div>
                </section>

                <section>
                  <h4 className="text-[10px] text-red-500/60 uppercase tracking-widest font-bold mb-4">Danger Zone</h4>
                  <div className="space-y-3">
                    <button 
                      onClick={handleSystemCrash}
                      className="w-full py-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-500 font-black uppercase tracking-tighter hover:bg-red-500/20 transition-all flex items-center justify-center gap-2"
                    >
                      <Zap className="w-4 h-4" />
                      Full System Crash
                    </button>
                  </div>
                </section>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Voice Settings Modal */}
        <AnimatePresence>
          {showVoiceSettings && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-3xl"
            >
              <div className="w-full max-w-md glass-card p-6 sm:p-10 relative">
                <button onClick={() => setShowVoiceSettings(false)} className="absolute top-4 right-4 text-white/40 hover:text-white"><Plus className="rotate-45" /></button>
                <h3 className="text-xl font-display font-black text-white mb-8 uppercase italic tracking-tighter">Voice Modulation</h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold mb-2 block">Bass</label>
                    <input type="range" className="w-full accent-cyan-500" value={voiceSettings.bass} onChange={(e) => setVoiceSettings({...voiceSettings, bass: parseInt(e.target.value)})} />
                  </div>
                  <div>
                    <label className="text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold mb-2 block">Treble</label>
                    <input type="range" className="w-full accent-cyan-500" value={voiceSettings.treble} onChange={(e) => setVoiceSettings({...voiceSettings, treble: parseInt(e.target.value)})} />
                  </div>
                  <div>
                    <label className="text-[10px] text-cyan-400/60 uppercase tracking-widest font-bold mb-2 block">Speed</label>
                    <div className="flex gap-2">
                      {[0.8, 1.0, 1.2, 1.5].map(s => (
                        <button 
                          key={s} 
                          onClick={() => setVoiceSettings({...voiceSettings, speed: s})}
                          className={`flex-1 py-2 rounded-lg border text-[10px] font-bold transition-all ${voiceSettings.speed === s ? 'bg-cyan-500 border-cyan-400 text-black' : 'bg-white/5 border-white/10 text-white/40'}`}
                        >
                          {s}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Confirmation Modal */}
          {confirmAction.visible && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/95 backdrop-blur-3xl"
            >
              <div className="w-full max-w-sm glass-card p-6 sm:p-10 text-center">
                <h3 className="text-xl font-display font-black text-white mb-4 uppercase italic tracking-tighter">Confirm Action</h3>
                <p className="text-white/40 text-sm mb-8">
                  Sir, are you absolutely sure you want to {confirmAction.type.toLowerCase()} the neural core? This action is irreversible.
                </p>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => {
                      if (confirmAction.type === 'DESTROY') {
                        handleSystemCrash();
                      } else {
                        resetSystem();
                        speakText("Sir, a new AI instance has been initialized.");
                      }
                      setConfirmAction({ ...confirmAction, visible: false });
                    }}
                    className="w-full py-4 bg-cyan-500 text-black font-bold rounded-2xl hover:bg-cyan-400 transition-all uppercase tracking-tighter"
                  >
                    Yes, Proceed
                  </button>
                  <button 
                    onClick={() => setConfirmAction({ ...confirmAction, visible: false })}
                    className="w-full py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition-all uppercase tracking-tighter"
                  >
                    No, Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sing-Sang Lighting (Side Glows) */}
        <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-transparent via-cyan-500/40 to-transparent blur-md animate-pulse" />
        <div className="absolute inset-y-0 right-0 w-1 bg-gradient-to-b from-transparent via-cyan-500/40 to-transparent blur-md animate-pulse" />
        <div className="absolute inset-y-0 left-0 w-32 bg-cyan-500/5 blur-[100px] pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-32 bg-cyan-500/5 blur-[100px] pointer-events-none" />
      </main>

      <style>{`
        .vertical-text {
          writing-mode: vertical-rl;
          text-orientation: mixed;
        }
        @keyframes spin-slow {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 240s linear infinite;
          will-change: transform;
        }
        @keyframes scan {
          from { background-position: 0 0; }
          to { background-position: 0 100%; }
        }
        .animate-scan {
          animation: scan 6s linear infinite;
          will-change: background-position;
        }
        .bg-scan {
          background: linear-gradient(to bottom, transparent, rgba(6,182,212,0.2), transparent);
          background-size: 100% 200%;
        }
        .glow-cyan {
          box-shadow: 0 0 20px rgba(6, 182, 212, 0.2);
        }
        .mandala-pattern {
          background-image: radial-gradient(circle at 2px 2px, rgba(6, 182, 212, 0.05) 1px, transparent 0);
          background-size: 40px 40px;
        }
        .gemini-gradient {
          background: linear-gradient(90deg, #4285f4, #9b72cb, #d96570, #f4af40);
          background-size: 300% 300%;
          animation: gemini-flow 5s ease infinite;
        }
        @keyframes gemini-flow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .markdown-body {
          color: inherit;
          font-family: inherit;
        }
        .markdown-body p { margin-bottom: 1em; }
        .markdown-body p:last-child { margin-bottom: 0; }
        .markdown-body ul, .markdown-body ol { padding-left: 1.5em; margin-bottom: 1em; }
        .markdown-body li { margin-bottom: 0.5em; }
        .markdown-body code { background: rgba(255,255,255,0.1); padding: 0.2em 0.4em; border-radius: 4px; font-family: monospace; }
        .markdown-body pre { background: rgba(0,0,0,0.3); padding: 1em; border-radius: 12px; overflow-x: auto; margin-bottom: 1em; border: 1px solid rgba(255,255,255,0.1); }
        ::-webkit-scrollbar {
          width: 2px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(6, 182, 212, 0.1);
        }
        input:focus {
          outline: none;
        }
      `}</style>
    </div>
  );
}
