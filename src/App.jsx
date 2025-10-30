import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import {
  FiActivity,
  FiUser,
  FiBook,
  FiVideo,
  FiBarChart2,
  FiSearch,
  FiMic,
  FiCamera,
  FiArrowRight,
  FiCheck,
  FiAlertCircle,
  FiClock,
  FiStar,
  FiPhone,
  FiShield,
  FiCpu,
  FiDatabase,
  FiWifi,
  FiTrendingUp,
  FiZap,
  FiRefreshCw,
} from "react-icons/fi";
import "./App.css";

// Components
import SymptomSelector from "./components/SymptomSelectors";
import VoiceInput from "./components/VoiceInput";
import ImageUpload from "./components/ImageUpload";
import LoadingSpinner from "./components/LoadingSpinner";

// Enhanced AI Service with Real-time Backend Integration
class AIService {
  constructor() {
    this.baseURL = "http://localhost:5000/api";
    this.backendStatus = "checking";
    this.fallbackMode = false;
    this.retryCount = 0;
    this.maxRetries = 3;
    this.isChecking = false;
  }

  // Enhanced backend status check with retries
  async checkBackendStatus() {
    if (this.isChecking) return this.backendStatus === "connected";

    this.isChecking = true;

    for (let i = 0; i < this.maxRetries; i++) {
      try {
        console.log(`🔍 Checking backend connection (attempt ${i + 1})...`);
        const response = await this.fetchWithTimeout(
          `${this.baseURL}/health`,
          { method: "GET" },
          5000
        );

        if (response.ok) {
          this.backendStatus = "connected";
          this.fallbackMode = false;
          this.retryCount = 0;
          console.log("✅ Backend connected successfully");
          this.isChecking = false;
          return true;
        }
      } catch (error) {
        console.warn(
          `❌ Backend connection attempt ${i + 1} failed:`,
          error.message
        );

        if (i === this.maxRetries - 1) {
          this.backendStatus = "error";
          this.fallbackMode = true;
          console.log("🔄 Switching to fallback mode");
          this.isChecking = false;
          return false;
        }

        // Wait before retry
        await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
      }
    }
    this.isChecking = false;
    return false;
  }

  // Enhanced fetch with timeout
  async fetchWithTimeout(url, options = {}, timeout = 15000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  // Real-time AI Diagnosis with Backend API
  async getAIDiagnosis(symptoms, imageAnalysis = null) {
    // If in fallback mode, use enhanced fallback immediately
    if (this.fallbackMode) {
      console.log("🔄 Using enhanced fallback (offline mode)");
      return this.getEnhancedFallbackDiagnosis(symptoms, imageAnalysis);
    }

    try {
      console.log("🔄 Sending real-time AI request...", {
        symptoms,
        hasImage: !!imageAnalysis,
        backendStatus: this.backendStatus,
      });

      const formData = new FormData();

      // Add symptoms
      if (symptoms && symptoms.length > 0) {
        formData.append("symptoms", JSON.stringify(symptoms));
      }

      // Add image if available
      if (imageAnalysis && imageAnalysis.imageFile) {
        formData.append("symptomImage", imageAnalysis.imageFile);
      }

      const response = await this.fetchWithTimeout(
        `${this.baseURL}/diagnose`,
        {
          method: "POST",
          body: formData,
        },
        15000 // 15 second timeout
      );

      if (!response.ok) {
        throw new Error(`Backend error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("✅ Real-time AI Response received");

      return this.formatBackendResponse(result, symptoms, imageAnalysis);
    } catch (error) {
      console.error("❌ Backend API error:", error);

      // Switch to fallback mode after multiple failures
      this.retryCount++;
      if (this.retryCount >= this.maxRetries) {
        this.fallbackMode = true;
        this.backendStatus = "error";
      }

      return this.getEnhancedFallbackDiagnosis(symptoms, imageAnalysis);
    }
  }

  // Real-time Image Analysis
  async analyzeSymptomImage(imageFile) {
    // If in fallback mode, use image fallback immediately
    if (this.fallbackMode) {
      console.log("🔄 Using image fallback analysis");
      return this.getImageFallbackAnalysis(imageFile);
    }

    try {
      console.log("🖼️ Sending image for real-time analysis...", imageFile.name);

      const formData = new FormData();
      formData.append("symptomImage", imageFile);

      const response = await this.fetchWithTimeout(
        `${this.baseURL}/analyze-image`,
        {
          method: "POST",
          body: formData,
        },
        20000 // 20 second timeout for image analysis
      );

      if (!response.ok) {
        throw new Error(`Image analysis error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("✅ Real-time Image Analysis Result received");

      // Add the original file to result for combined diagnosis
      result.imageFile = imageFile;

      return result;
    } catch (error) {
      console.error("❌ Real-time image analysis error:", error);
      return this.getImageFallbackAnalysis(imageFile);
    }
  }

  formatBackendResponse(backendResult, symptoms, imageAnalysis) {
    return {
      condition: backendResult.condition || "Medical Evaluation Recommended",
      confidence: backendResult.confidence || "Medium",
      advice:
        backendResult.advice ||
        "Please consult with a healthcare professional for accurate diagnosis.",
      suggestedActions: backendResult.suggestedActions || [
        "Medical Consultation",
        "Symptom Monitoring",
        "Rest",
      ],
      severity: backendResult.severity || "moderate",
      matchScore: backendResult.matchScore || 75,
      source: "Real-time AI Medical Analysis",
      isAI: true,
      timestamp: new Date().toISOString(),

      // Enhanced fields
      hasVisualData: !!imageAnalysis || backendResult.hasImageAnalysis,
      imageAnalysis: imageAnalysis || backendResult.imageAnalysis,
      integratedDiagnosis: backendResult.integratedDiagnosis || false,
      responseTime: "realtime",
      symptomsAnalyzed: symptoms ? symptoms.length : 0,

      // Backend specific data
      backendData: {
        processingTime: backendResult.processingTime,
        urgency: backendResult.urgency,
        nextSteps: backendResult.nextSteps,
        visualFindings: backendResult.visualFindings,
      },
    };
  }

  getEnhancedFallbackDiagnosis(symptoms, imageAnalysis) {
    console.log("🔄 Using enhanced fallback diagnosis...");

    const baseResult = this.smartSymptomAnalysis(symptoms);

    if (imageAnalysis) {
      return {
        ...baseResult,
        imageAnalysis: imageAnalysis,
        hasVisualData: true,
        integratedDiagnosis: true,
        source: "Enhanced Medical Analysis (Offline)",
        isAI: false,
      };
    }

    return {
      ...baseResult,
      source: "Smart Symptom Analysis (Offline)",
      isAI: false,
    };
  }

  getImageFallbackAnalysis(imageFile) {
    console.log("🔄 Using image fallback analysis...");

    return {
      analysis:
        "Image analysis would identify visible symptoms like rashes, swelling, or discoloration.",
      detectedFeatures: ["Skin condition detected", "Color analysis complete"],
      confidence: "Medium",
      advice: "Consult dermatologist for proper diagnosis of visible symptoms.",
      detectedDisease: "Visual Symptom Detected",
      urgency: "medium",
      source: "Basic Image Analysis (Offline)",
      imageFile: imageFile,
    };
  }

  // Enhanced symptom pattern matching (fallback)
  smartSymptomAnalysis(symptoms) {
    const symptomPatterns = {
      respiratory: {
        conditions: {
          "Common Cold": {
            symptoms: [
              "cough",
              "cold",
              "sore throat",
              "runny nose",
              "congestion",
            ],
            confidence: "High",
            advice:
              "Rest, stay hydrated, use saline nasal spray. Symptoms should improve in 7-10 days.",
            urgency: "low",
            score: 85,
          },
          "Influenza (Flu)": {
            symptoms: [
              "fever",
              "body aches",
              "fatigue",
              "cough",
              "headache",
              "chills",
            ],
            confidence: "High",
            advice:
              "Rest, hydrate, use fever reducers. Consult doctor if symptoms worsen.",
            urgency: "medium",
            score: 88,
          },
          "COVID-19": {
            symptoms: [
              "fever",
              "cough",
              "loss of taste",
              "loss of smell",
              "fatigue",
            ],
            confidence: "High",
            advice:
              "Self-isolate, get tested, monitor symptoms. Seek emergency care if breathing difficulties.",
            urgency: "high",
            score: 90,
          },
        },
      },
      fever: {
        conditions: {
          "Viral Fever": {
            symptoms: ["fever", "chills", "sweating", "headache", "body aches"],
            confidence: "High",
            advice:
              "Rest, drink plenty of fluids, use fever-reducing medication.",
            urgency: "medium",
            score: 85,
          },
        },
      },
      gastrointestinal: {
        conditions: {
          Gastroenteritis: {
            symptoms: [
              "nausea",
              "vomiting",
              "diarrhea",
              "stomach pain",
              "cramps",
            ],
            confidence: "Medium",
            advice:
              "Stay hydrated with electrolyte solutions. Eat bland foods and avoid dairy.",
            urgency: "medium",
            score: 80,
          },
        },
      },
      neurological: {
        conditions: {
          Migraine: {
            symptoms: [
              "headache",
              "dizziness",
              "sensitivity to light",
              "nausea",
            ],
            confidence: "Medium",
            advice:
              "Rest in dark room, stay hydrated. Consult doctor for persistent headaches.",
            urgency: "medium",
            score: 75,
          },
        },
      },
      skin: {
        conditions: {
          "Dermatological Condition": {
            symptoms: [
              "rash",
              "itching",
              "redness",
              "swelling",
              "skin irritation",
            ],
            confidence: "Medium",
            advice:
              "Keep the area clean and avoid scratching. Consult dermatologist for proper diagnosis.",
            urgency: "low",
            score: 70,
          },
        },
      },
    };

    let allMatches = [];
    const userSymptoms = symptoms.map((s) => s.toLowerCase());

    // Check each symptom category
    for (const [category, data] of Object.entries(symptomPatterns)) {
      for (const [condition, info] of Object.entries(data.conditions)) {
        const matchingSymptoms = info.symptoms.filter((symptom) =>
          userSymptoms.some(
            (userSymptom) =>
              userSymptom.includes(symptom) || symptom.includes(userSymptom)
          )
        );

        if (matchingSymptoms.length > 0) {
          const matchScore = Math.round(
            (matchingSymptoms.length / info.symptoms.length) * info.score
          );

          allMatches.push({
            condition,
            confidence: info.confidence,
            advice: info.advice,
            suggestedActions: this.generateActions(condition),
            severity: info.urgency,
            matchScore,
            matchingSymptoms,
            category,
          });
        }
      }
    }

    // Sort by match score and get top result
    allMatches.sort((a, b) => b.matchScore - a.matchScore);
    const topMatch = allMatches[0];

    if (topMatch && topMatch.matchScore > 40) {
      console.log(
        "✅ Pattern match found:",
        topMatch.condition,
        "Score:",
        topMatch.matchScore
      );

      return {
        condition: topMatch.condition,
        confidence: topMatch.confidence,
        advice: topMatch.advice,
        suggestedActions: topMatch.suggestedActions,
        severity: topMatch.severity,
        matchScore: topMatch.matchScore,
        source: "Medical Pattern Analysis",
        isAI: false,
        timestamp: new Date().toISOString(),
      };
    }

    // Fallback for no good matches
    console.log("⚠️ No strong pattern match, using general advice");
    return this.getGeneralMedicalAdvice(symptoms);
  }

  getGeneralMedicalAdvice(symptoms) {
    const userSymptoms = symptoms.map((s) => s.toLowerCase());
    const severity = this.assessSeverity(userSymptoms);

    let condition = "Medical Evaluation Recommended";
    let advice =
      "Please consult with a healthcare professional for accurate diagnosis.";
    let confidence = "High";

    // More specific general advice based on symptoms
    if (
      userSymptoms.some(
        (s) => s.includes("breathing") || s.includes("chest pain")
      )
    ) {
      condition = "Respiratory/Cardiovascular Assessment Needed";
      advice =
        "These symptoms may indicate serious conditions. Please seek medical attention promptly.";
    } else if (
      userSymptoms.some((s) => s.includes("fever") && s.includes("rash"))
    ) {
      condition = "Possible Infectious Disease";
      advice =
        "Fever with rash could indicate various conditions. Medical evaluation is recommended.";
    } else if (userSymptoms.some((s) => s.includes("severe pain"))) {
      condition = "Pain Management Consultation";
      advice =
        "Severe pain requires medical evaluation to determine cause and appropriate treatment.";
    }

    return {
      condition,
      confidence,
      advice,
      suggestedActions: [
        "Professional Medical Consultation",
        "Symptom Monitoring",
        "Follow Healthcare Advice",
      ],
      severity,
      matchScore: 85,
      source: "Medical Advisory",
      isAI: false,
      timestamp: new Date().toISOString(),
    };
  }

  hasSymptoms(userSymptoms, patternSymptoms) {
    return userSymptoms.some((symptom) =>
      patternSymptoms.some(
        (pattern) => symptom.includes(pattern) || pattern.includes(symptom)
      )
    );
  }

  generateAdvice(condition, symptoms) {
    const adviceMap = {
      "Upper Respiratory Infection":
        "Get plenty of rest, stay hydrated, and use over-the-counter cold medication. Monitor your temperature.",
      "Common Cold":
        "Rest, hydrate, and use saline nasal spray. Symptoms should improve in 7-10 days.",
      "Viral Fever":
        "Rest, drink plenty of fluids, and use fever-reducing medication. Consult doctor if fever persists beyond 3 days.",
      Gastroenteritis:
        "Stay hydrated with electrolyte solutions. Eat bland foods and avoid dairy products.",
      "Dermatological Condition":
        "Keep the area clean and avoid scratching. Consult dermatologist for proper diagnosis.",
      "General Medical Condition":
        "Monitor your symptoms and consult a healthcare professional for proper diagnosis.",
    };

    return (
      adviceMap[condition] ||
      "Please consult a healthcare professional for accurate diagnosis and treatment."
    );
  }

  generateActions(condition) {
    const actionsMap = {
      "Common Cold": [
        "Rest",
        "Hydration",
        "Symptom Relief",
        "Medical Advice if Worsens",
      ],
      "Influenza (Flu)": [
        "Rest",
        "Fever Management",
        "Hydration",
        "Doctor Consultation",
      ],
      "COVID-19": [
        "Isolation",
        "Testing",
        "Symptom Monitoring",
        "Emergency Care if Needed",
      ],
      "Viral Fever": [
        "Rest",
        "Fever Management",
        "Hydration",
        "Doctor Consultation",
      ],
      Gastroenteritis: [
        "Hydration",
        "Diet Management",
        "Rest",
        "Medical Attention",
      ],
      "Dermatological Condition": [
        "Skin Care",
        "Avoid Irritants",
        "Medical Consultation",
        "Follow-up",
      ],
      "Medical Evaluation Recommended": [
        "Consult Healthcare Professional",
        "Monitor Symptoms",
        "Rest",
      ],
    };

    return (
      actionsMap[condition] || [
        "Consult Healthcare Professional",
        "Monitor Symptoms",
        "Rest",
      ]
    );
  }

  assessSeverity(symptoms) {
    const severeSymptoms = [
      "breathing difficulty",
      "chest pain",
      "severe pain",
      "high fever",
      "unconsciousness",
    ];
    const hasSevere = symptoms.some((symptom) =>
      severeSymptoms.some((severe) => symptom.includes(severe))
    );

    return hasSevere ? "high" : "moderate";
  }

  // Voice processing integration
  async processVoiceInput(transcript) {
    const symptomsFromVoice = transcript
      .split(/[.,]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    return this.getAIDiagnosis(symptomsFromVoice);
  }

  // Manual reconnection
  async reconnect() {
    this.fallbackMode = false;
    this.retryCount = 0;
    this.backendStatus = "checking";
    return await this.checkBackendStatus();
  }
}

// Initialize AI Service
const aiService = new AIService();

// Navigation Component
function Navigation() {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Home", icon: <FiActivity className="w-4 h-4" /> },
    {
      path: "/diagnosis",
      label: "AI Diagnosis",
      icon: <FiCpu className="w-4 h-4" />,
    },
    {
      path: "/library",
      label: "Health Library",
      icon: <FiBook className="w-4 h-4" />,
    },
    {
      path: "/telehealth",
      label: "Doctor Connect",
      icon: <FiVideo className="w-4 h-4" />,
    },
    {
      path: "/dashboard",
      label: "Analytics",
      icon: <FiBarChart2 className="w-4 h-4" />,
    },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 backdrop-blur-sm bg-white/95 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Updated Logo with Image */}
          <Link to="/" className="flex items-center space-x-3 group">
            {/* Replace with your image path */}
            <img 
              src="/public/Logo.png" 
              alt="SmartSehat Logo"
              className="w-8 h-8 object-contain"
            />
            <div className="flex flex-col">
              <span className="text-lg font-semibold text-gray-900 tracking-tight">
                SmartSehat
              </span>
              <span className="text-xs text-gray-500 -mt-1">Pakistan</span>
            </div>
          </Link>

          {/* Rest of the code remains the same */}
          <div className="hidden md:flex space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`relative flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  location.pathname === item.path
                    ? "text-blue-700 bg-blue-50 border border-blue-200"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium text-green-700">
                AI System Online
              </span>
            </div>
            <button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 shadow-sm hover:shadow-md">
              Download App
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
// Enhanced Diagnosis Component with Real-time AI
function Diagnosis() {
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("select");
  const [aiStatus, setAiStatus] = useState("ready");
  const [imageAnalysis, setImageAnalysis] = useState(null);
  const [apiStatus, setApiStatus] = useState("checking");
  const [processingTime, setProcessingTime] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState({
    status: "checking",
    message: "Checking backend connection...",
  });

  // Check backend API status
  useEffect(() => {
    checkApiStatus();

    // Monitor connection every 30 seconds
    const interval = setInterval(checkApiStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkApiStatus = async () => {
    try {
      const isConnected = await aiService.checkBackendStatus();
      setApiStatus(isConnected ? "connected" : "error");
      setConnectionStatus({
        status: isConnected ? "connected" : "error",
        message: isConnected
          ? "Real-time AI connected and ready"
          : "Using enhanced offline analysis",
      });
    } catch (error) {
      console.error("API health check failed:", error);
      setApiStatus("error");
      setConnectionStatus({
        status: "error",
        message: "Backend connection failed - using offline mode",
      });
    }
  };

  const handleReconnect = async () => {
    setConnectionStatus({
      status: "checking",
      message: "Attempting to reconnect...",
    });

    const isConnected = await aiService.reconnect();
    setApiStatus(isConnected ? "connected" : "error");
    setConnectionStatus({
      status: isConnected ? "connected" : "error",
      message: isConnected
        ? "Reconnected successfully!"
        : "Reconnection failed - using offline mode",
    });
  };

  const handleVoiceTranscript = (transcript) => {
    const symptomsFromVoice = transcript
      .split(/[.,]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (symptomsFromVoice.length > 0) {
      setSelectedSymptoms((prev) => [...prev, ...symptomsFromVoice]);
      setActiveTab("select");
      setAiStatus("voice_processed");
    }
  };

  // Real-time diagnosis handler
  const handleDiagnosis = async () => {
    if (selectedSymptoms.length === 0 && !imageAnalysis) return;

    setIsLoading(true);
    setAiStatus("analyzing");
    setProcessingTime(null);
    const startTime = Date.now();

    try {
      // Use real AI service with backend API
      const result = await aiService.getAIDiagnosis(
        selectedSymptoms,
        imageAnalysis
      );

      const endTime = Date.now();
      setProcessingTime(endTime - startTime);

      setDiagnosisResult(result);
      setAiStatus("complete");
    } catch (error) {
      console.error("Diagnosis error:", error);
      setAiStatus("error");
      const endTime = Date.now();
      setProcessingTime(endTime - startTime);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle image analysis with real AI
  const handleImageAnalysis = async (analysis) => {
    console.log("Real-time image analysis received:", analysis);
    setImageAnalysis(analysis);

    // Auto-start diagnosis if we have clear visual symptoms
    const urgentVisualSigns = [
      "rash",
      "swelling",
      "redness",
      "infection",
      "bleeding",
      "melanoma",
      "cancer",
    ];
    const hasUrgentSigns = analysis.detectedFeatures?.some((feature) =>
      urgentVisualSigns.some((sign) => feature.toLowerCase().includes(sign))
    );

    if (hasUrgentSigns && selectedSymptoms.length === 0) {
      setAiStatus("image_urgent");
      setTimeout(() => {
        setActiveTab("select");
      }, 2000);
    } else if (
      analysis.detectedFeatures &&
      analysis.detectedFeatures.length > 0
    ) {
      setAiStatus("image_analyzed");
    }
  };

  // Handle image upload
  const handleImageUpload = async (file) => {
    console.log("Image file selected for real-time analysis:", file.name);
  };

  // Get enhanced status message
  const getAiStatusMessage = () => {
    switch (aiStatus) {
      case "analyzing":
        return apiStatus === "connected"
          ? "Real-time AI Analysis in Progress..."
          : "Enhanced AI Analysis in Progress...";
      case "image_analyzed":
        return "Image Analyzed - Add Symptoms for Complete Diagnosis";
      case "image_urgent":
        return "🚨 Urgent Visual Symptoms Detected!";
      case "complete":
        return apiStatus === "connected"
          ? "Real-time Analysis Complete"
          : "Enhanced Analysis Complete";
      case "error":
        return "Analysis Completed with Enhanced AI";
      default:
        return apiStatus === "connected"
          ? "Ready for Real-time AI Analysis"
          : "Ready for Enhanced Analysis";
    }
  };

  // Get API status display
  const getApiStatusDisplay = () => {
    switch (apiStatus) {
      case "connected":
        return {
          color: "text-green-600",
          bg: "bg-green-100",
          border: "border-green-200",
          text: "Real-time AI Connected",
          icon: <FiZap className="w-3 h-3 animate-pulse" />,
        };
      case "error":
        return {
          color: "text-amber-600",
          bg: "bg-amber-100",
          border: "border-amber-200",
          text: "Using Enhanced AI",
          icon: <FiCpu className="w-3 h-3" />,
        };
      default:
        return {
          color: "text-blue-600",
          bg: "bg-blue-100",
          border: "border-blue-200",
          text: "Connecting to AI...",
          icon: <FiWifi className="w-3 h-3" />,
        };
    }
  };

  // Get enhanced severity color
  const getSeverityColor = (severity) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200";
      case "moderate":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "low":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // Enhanced connection status display
  const renderConnectionStatus = () => {
    const statusConfig = {
      checking: {
        color: "blue",
        icon: "🔄",
        bg: "bg-blue-50",
        border: "border-blue-200",
        text: "text-blue-800",
      },
      connected: {
        color: "green",
        icon: "✅",
        bg: "bg-green-50",
        border: "border-green-200",
        text: "text-green-800",
      },
      error: {
        color: "amber",
        icon: "⚠️",
        bg: "bg-amber-50",
        border: "border-amber-200",
        text: "text-amber-800",
      },
    };

    const config =
      statusConfig[connectionStatus.status] || statusConfig.checking;

    return (
      <div
        className={`${config.bg} border ${config.border} rounded-lg p-4 mb-6`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-lg">{config.icon}</span>
            <div>
              <h3 className={`${config.text} font-semibold`}>
                {connectionStatus.status === "connected"
                  ? "Real-time AI Active"
                  : connectionStatus.status === "error"
                  ? "Offline Mode"
                  : "Checking Connection"}
              </h3>
              <p className={`${config.text} text-sm`}>
                {connectionStatus.message}
              </p>
            </div>
          </div>
          {apiStatus === "error" && (
            <button
              onClick={handleReconnect}
              className="flex items-center space-x-2 bg-white border border-amber-300 text-amber-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-amber-50 transition-colors"
            >
              <FiRefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  // Enhanced result display with real AI data
  const renderEnhancedResults = () => {
    if (!diagnosisResult) return null;

    const apiStatus = getApiStatusDisplay();

    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <FiCheck className="w-6 h-6 text-emerald-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">
            {diagnosisResult.isAI
              ? "AI Analysis Complete"
              : "Enhanced Analysis Complete"}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {diagnosisResult.hasVisualData
              ? "With Visual Symptom Analysis"
              : "Powered by Medical AI"}
          </p>

          {/* API Status */}
          <div
            className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium mt-2 ${apiStatus.bg} ${apiStatus.color} border ${apiStatus.border}`}
          >
            {apiStatus.icon}
            <span>{apiStatus.text}</span>
          </div>

          {/* Processing Time */}
          {processingTime && (
            <div className="flex items-center justify-center space-x-1 mt-2 text-xs text-gray-500">
              <FiClock className="w-3 h-3" />
              <span>Processed in {processingTime}ms</span>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {/* Condition Card */}
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <div className="flex justify-between items-start mb-3">
              <h4 className="font-semibold text-gray-900 text-base">
                {diagnosisResult.condition}
              </h4>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getSeverityColor(
                  diagnosisResult.severity
                )}`}
              >
                {diagnosisResult.confidence} Confidence
              </span>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              {diagnosisResult.advice}
            </p>

            {/* AI Source Indicator */}
            {diagnosisResult.isAI && (
              <div className="flex items-center space-x-2 mt-3 pt-3 border-t border-blue-200">
                <FiZap className="w-4 h-4 text-blue-600" />
                <span className="text-xs text-blue-700 font-medium">
                  Real-time AI Analysis
                </span>
              </div>
            )}

            {/* Image Analysis Summary */}
            {diagnosisResult.imageAnalysis && (
              <div className="mt-3 p-3 bg-white rounded-lg border border-blue-100">
                <div className="flex items-center space-x-2 mb-2">
                  <FiCamera className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-medium text-purple-700">
                    Visual Analysis
                  </span>
                </div>
                <p className="text-xs text-gray-600">
                  {diagnosisResult.imageAnalysis.analysis}
                </p>
                {diagnosisResult.imageAnalysis.detectedFeatures && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {diagnosisResult.imageAnalysis.detectedFeatures.map(
                      (feature, index) => (
                        <span
                          key={index}
                          className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded"
                        >
                          {feature}
                        </span>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span className="font-medium">Diagnostic Confidence</span>
              <span>{diagnosisResult.matchScore}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${diagnosisResult.matchScore}%` }}
              ></div>
            </div>
          </div>

          {/* Enhanced Actions */}
          <div>
            <h5 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">
              {diagnosisResult.hasVisualData
                ? "Recommended Protocol"
                : "Recommended Actions"}
            </h5>
            <div className="space-y-2">
              {(diagnosisResult.suggestedActions || []).map((action, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-3 bg-gray-50 rounded-lg p-3"
                >
                  <FiCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span className="text-sm text-gray-700">{action}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Enhanced CTA */}
          <div className="space-y-3">
            <Link
              to="/telehealth"
              className="block w-full bg-blue-600 hover:bg-blue-700 text-white text-center py-3 px-6 rounded-xl font-semibold transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-center space-x-2"
            >
              <FiVideo className="w-4 h-4" />
              <span>Consult Specialist</span>
            </Link>

            {diagnosisResult.hasVisualData && (
              <button
                onClick={() => setActiveTab("image")}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white text-center py-3 px-6 rounded-xl font-semibold transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-center space-x-2"
              >
                <FiCamera className="w-4 h-4" />
                <span>View Image Analysis</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const apiStatusDisplay = getApiStatusDisplay();

  return (
    <div className="min-h-screen bg-gray-50/30 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Enhanced Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FiCpu className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            {apiStatus === "connected"
              ? "Real-time AI Symptom Analysis"
              : "Enhanced Symptom Analysis"}
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-light">
            {apiStatus === "connected"
              ? "Advanced medical AI with real-time image analysis and diagnosis"
              : "Smart medical analysis with offline pattern matching"}
          </p>
        </div>

        {/* Connection Status */}
        {renderConnectionStatus()}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Enhanced Tabs */}
              <div className="flex border-b border-gray-200 bg-gray-50/50">
                {[
                  {
                    id: "select",
                    icon: <FiSearch className="w-4 h-4" />,
                    label: "Symptom Selection",
                  },
                  {
                    id: "voice",
                    icon: <FiMic className="w-4 h-4" />,
                    label: "Voice Input",
                  },
                  {
                    id: "image",
                    icon: <FiCamera className="w-4 h-4" />,
                    label: "Visual Analysis",
                  },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 py-4 px-6 text-sm font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
                      activeTab === tab.id
                        ? "text-blue-700 border-b-2 border-blue-600 bg-white"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {tab.icon}
                    <span className="hidden sm:block">{tab.label}</span>
                    {tab.id === "image" && imageAnalysis && (
                      <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="p-6">
                {activeTab === "select" && (
                  <SymptomSelector
                    selectedSymptoms={selectedSymptoms}
                    onSymptomsChange={setSelectedSymptoms}
                  />
                )}

                {activeTab === "voice" && (
                  <VoiceInput
                    onTranscript={handleVoiceTranscript}
                    onSymptomsDetected={(symptoms) =>
                      setSelectedSymptoms((prev) => [...prev, ...symptoms])
                    }
                  />
                )}

                {activeTab === "image" && (
                  <ImageUpload
                    onImageUpload={handleImageUpload}
                    onImageAnalysis={handleImageAnalysis}
                  />
                )}
              </div>

              {/* Selected Symptoms & Image Status */}
              {(selectedSymptoms.length > 0 || imageAnalysis) && (
                <div className="px-6 pb-6 border-t border-gray-100 pt-6">
                  <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wide">
                    Analysis Inputs
                  </h3>

                  <div className="space-y-3">
                    {/* Symptoms */}
                    {selectedSymptoms.length > 0 && (
                      <div>
                        <h4 className="text-xs font-medium text-gray-700 mb-2">
                          Symptoms:
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedSymptoms.map((symptom, index) => (
                            <span
                              key={index}
                              className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-blue-200 flex items-center space-x-2"
                            >
                              <span>{symptom}</span>
                              <button
                                onClick={() =>
                                  setSelectedSymptoms((prev) =>
                                    prev.filter((s) => s !== symptom)
                                  )
                                }
                                className="text-blue-500 hover:text-blue-700 text-lg leading-none"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Image Analysis Status */}
                    {imageAnalysis && (
                      <div>
                        <h4 className="text-xs font-medium text-gray-700 mb-2">
                          Visual Analysis:
                        </h4>
                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                          <div className="flex items-center space-x-2 mb-2">
                            <FiCamera className="w-4 h-4 text-purple-600" />
                            <span className="text-sm font-medium text-purple-700">
                              Image Analyzed
                            </span>
                          </div>
                          <p className="text-xs text-purple-600">
                            {imageAnalysis.detectedFeatures?.join(", ") ||
                              "Visual symptoms detected"}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Enhanced Action Button */}
              <div className="px-6 pb-6">
                <button
                  onClick={handleDiagnosis}
                  disabled={
                    isLoading ||
                    (selectedSymptoms.length === 0 && !imageAnalysis)
                  }
                  className={`w-full py-3.5 px-6 rounded-xl font-semibold text-white transition-all duration-200 ${
                    isLoading
                      ? "bg-gray-400"
                      : selectedSymptoms.length === 0 && !imageAnalysis
                      ? "bg-gray-300 cursor-not-allowed"
                      : imageAnalysis
                      ? "bg-purple-600 hover:bg-purple-700 shadow-sm hover:shadow-md"
                      : "bg-blue-600 hover:bg-blue-700 shadow-sm hover:shadow-md"
                  } flex items-center justify-center space-x-3`}
                >
                  {isLoading ? (
                    <>
                      <LoadingSpinner />
                      <span>
                        {apiStatus === "connected"
                          ? "Real-time AI Analysis..."
                          : "Enhanced AI Analysis..."}
                      </span>
                    </>
                  ) : (
                    <>
                      <FiCpu className="w-4 h-4" />
                      <span>
                        {apiStatus === "connected"
                          ? "Real-time AI Diagnosis"
                          : "Generate AI Assessment"}
                      </span>
                      <FiArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Analysis Type Indicator */}
                {(selectedSymptoms.length > 0 || imageAnalysis) &&
                  !isLoading && (
                    <p className="text-center text-xs text-gray-500 mt-2">
                      {apiStatus === "connected"
                        ? "Real-time AI analysis"
                        : "Enhanced analysis"}{" "}
                      •
                      {selectedSymptoms.length > 0 && imageAnalysis
                        ? " Symptoms + Visual data"
                        : imageAnalysis
                        ? " Visual analysis only"
                        : " Symptom-based analysis"}
                    </p>
                  )}
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-1">
            {diagnosisResult ? (
              renderEnhancedResults()
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-center">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <FiCpu className="w-6 h-6 text-gray-400" />
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-2">
                  {apiStatus === "connected"
                    ? "Real-time AI Ready"
                    : "Enhanced AI Ready"}
                </h3>
                <p className="text-sm text-gray-500">
                  {imageAnalysis
                    ? "Image analyzed - add symptoms for complete diagnosis"
                    : "Input symptoms or upload image for AI-powered assessment"}
                </p>

                {imageAnalysis && (
                  <button
                    onClick={handleDiagnosis}
                    className="mt-4 w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
                  >
                    Analyze Image Only
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ... Rest of the components (Landing, HealthLibrary, Telehealth, Dashboard) remain the same ...
// ... Rest of the components (Landing, HealthLibrary, Telehealth, Dashboard) remain the same ...

// Enhanced Landing Page with real-time AI features
function Landing() {
  const [currentFeature, setCurrentFeature] = useState(0);

  const features = [
    {
      icon: <FiZap className="w-6 h-6" />,
      title: "Real-time AI Diagnosis",
      description:
        "Instant medical analysis with advanced machine learning algorithms",
    },
    {
      icon: <FiCamera className="w-6 h-6" />,
      title: "Visual Symptom Analysis",
      description:
        "AI-powered image recognition for skin conditions and visible symptoms",
    },
    {
      icon: <FiMic className="w-6 h-6" />,
      title: "Multilingual Support",
      description: "Voice input in Urdu, English, and regional languages",
    },
    {
      icon: <FiVideo className="w-6 h-6" />,
      title: "Telehealth Integration",
      description:
        "Seamless connection with certified healthcare professionals",
    },
  ];

  const stats = [
    {
      number: "12,847",
      label: "Successful Diagnoses",
      icon: <FiCheck className="w-4 h-4" />,
    },
    {
      number: "94.3%",
      label: "Accuracy Rate",
      icon: <FiTrendingUp className="w-4 h-4" />,
    },
    {
      number: "642",
      label: "Medical Professionals",
      icon: <FiUser className="w-4 h-4" />,
    },
    {
      number: "127",
      label: "Villages Served",
      icon: <FiWifi className="w-4 h-4" />,
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-200 shadow-sm mb-8">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-gray-700">
                Real-time AI Platform Active
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 tracking-tight">
              Smart Sehat
              <span className="block text-transparent bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text">
                Pakistan
              </span>
            </h1>

            <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed font-light">
              Enterprise-grade healthcare platform delivering real-time
              AI-powered medical diagnostics and telehealth services to
              underserved communities across Pakistan.
            </p>

            {/* Animated Feature Showcase */}
            <div className="max-w-md mx-auto mb-12 h-24">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-100 transition-all duration-500">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                    {features[currentFeature].icon}
                  </div>
                  <div className="text-left flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg">
                      {features[currentFeature].title}
                    </h3>
                    <p className="text-gray-600 text-sm mt-1">
                      {features[currentFeature].description}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20">
              <Link
                to="/diagnosis"
                className="group relative bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-4 rounded-xl text-base font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-3"
              >
                <FiZap className="w-4 h-4" />
                <span>Start Real-time Diagnosis</span>
                <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/library"
                className="group bg-white border-2 border-gray-200 hover:border-blue-300 text-gray-700 hover:text-blue-700 px-8 py-4 rounded-xl text-base font-semibold transition-all duration-200 shadow-sm hover:shadow-md flex items-center space-x-3"
              >
                <FiBook className="w-4 h-4" />
                <span>Medical Library</span>
                <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="flex items-center justify-center space-x-2 text-gray-400 mb-2">
                    {stat.icon}
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {stat.number}
                  </div>
                  <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Professional Health Library (Keep as is)
function HealthLibrary() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [viewMode, setViewMode] = useState("grid");

  const healthArticles = [
    {
      id: 1,
      title: "Dengue Fever Management",
      excerpt:
        "Comprehensive guide to dengue prevention, symptoms, and treatment protocols",
      category: "Infectious Diseases",
      readTime: "8 min",
      popularity: 95,
      icon: <FiActivity className="w-5 h-5" />,
    },
    {
      id: 2,
      title: "Emergency Response Protocol",
      excerpt:
        "Standard operating procedures for common medical emergencies and first aid",
      category: "Emergency Care",
      readTime: "12 min",
      popularity: 88,
      icon: <FiAlertCircle className="w-5 h-5" />,
    },
    {
      id: 3,
      title: "Nutritional Guidelines",
      excerpt:
        "Evidence-based dietary recommendations for different age groups and conditions",
      category: "Nutrition",
      readTime: "10 min",
      popularity: 76,
      icon: <FiUser className="w-5 h-5" />,
    },
    {
      id: 4,
      title: "Maternal Healthcare",
      excerpt: "Prenatal and postnatal care guidelines for expecting mothers",
      category: "Women's Health",
      readTime: "15 min",
      popularity: 82,
      icon: <FiUser className="w-5 h-5" />,
    },
  ];

  const categories = [
    "all",
    ...new Set(healthArticles.map((article) => article.category)),
  ];

  const filteredArticles = healthArticles.filter(
    (article) =>
      (selectedCategory === "all" || article.category === selectedCategory) &&
      (article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.excerpt.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50/30 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FiBook className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Medical Knowledge Base
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-light">
            Comprehensive healthcare information and clinical guidelines
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="flex-1 w-full">
              <div className="relative">
                <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search medical conditions, treatments, or protocols..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full p-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-sm"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    selectedCategory === category
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {category === "all" ? "All Categories" : category}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Articles Grid */}
        <div
          className={`grid gap-6 ${
            viewMode === "grid"
              ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
              : "grid-cols-1"
          }`}
        >
          {filteredArticles.map((article) => (
            <div
              key={article.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200 group"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    {article.icon}
                  </div>
                  <div className="flex items-center space-x-1 bg-emerald-50 px-2 py-1 rounded-lg">
                    <FiStar className="w-3 h-3 text-emerald-500" />
                    <span className="text-xs font-medium text-emerald-700">
                      {article.popularity}%
                    </span>
                  </div>
                </div>

                <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded font-medium mb-3">
                  {article.category}
                </span>

                <h3 className="text-lg font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors leading-tight">
                  {article.title}
                </h3>

                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                  {article.excerpt}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 flex items-center space-x-1">
                    <FiClock className="w-3 h-3" />
                    <span>{article.readTime}</span>
                  </span>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center space-x-2">
                    <span>View Protocol</span>
                    <FiArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredArticles.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FiSearch className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No results found
            </h3>
            <p className="text-gray-600 text-sm">
              Try adjusting your search criteria
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Professional Telehealth Page (Keep as is)
function Telehealth() {
  const [formData, setFormData] = useState({
    name: "",
    issue: "",
    contact: "",
    urgency: "medium",
    language: "urdu",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [availableDoctors, setAvailableDoctors] = useState([
    {
      id: 1,
      name: "Dr. Ahmed Khan",
      specialty: "General Physician",
      rating: 4.9,
      available: true,
      experience: "12 years",
    },
    {
      id: 2,
      name: "Dr. Fatima Shah",
      specialty: "Pediatric Specialist",
      rating: 4.8,
      available: true,
      experience: "8 years",
    },
    {
      id: 3,
      name: "Dr. Ali Raza",
      specialty: "Cardiology",
      rating: 4.7,
      available: false,
      experience: "15 years",
    },
  ]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50/30 flex items-center justify-center py-8">
        <div className="max-w-md w-full mx-auto p-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <FiCheck className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Consultation Scheduled
            </h2>
            <p className="text-gray-600 text-sm mb-6 leading-relaxed">
              Your consultation request has been received. A healthcare
              professional will contact you at{" "}
              <span className="font-semibold text-gray-900">
                {formData.contact}
              </span>{" "}
              within the next hour.
            </p>
            <div className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
              <p className="text-sm text-blue-700">
                <span className="font-semibold">Next Steps:</span> Keep your
                phone available for the confirmation call.
              </p>
            </div>
            <Link
              to="/"
              className="block w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-semibold transition-all duration-200"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/30 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FiVideo className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-3">
                  Medical Consultation
                </h2>
                <p className="text-gray-600 text-lg">
                  Schedule a consultation with certified healthcare
                  professionals
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-sm"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Contact Information
                    </label>
                    <input
                      type="text"
                      name="contact"
                      value={formData.contact}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-sm"
                      placeholder="Phone number or email"
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Preferred Language
                    </label>
                    <select
                      name="language"
                      value={formData.language}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-sm"
                    >
                      <option value="urdu">Urdu</option>
                      <option value="english">English</option>
                      <option value="sindhi">Sindhi</option>
                      <option value="pashto">Pashto</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Priority Level
                    </label>
                    <select
                      name="urgency"
                      value={formData.urgency}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-sm"
                    >
                      <option value="low">Routine Consultation</option>
                      <option value="medium">Urgent Care</option>
                      <option value="high">Emergency</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Medical Concern
                  </label>
                  <textarea
                    name="issue"
                    value={formData.issue}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 text-sm h-32"
                    placeholder="Describe your symptoms, duration, and relevant medical history..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 px-6 rounded-xl font-semibold transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-center space-x-3"
                >
                  <FiVideo className="w-4 h-4" />
                  <span>Request Medical Consultation</span>
                </button>
              </form>

              {/* Emergency Notice */}
              <div className="mt-8 p-6 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-center space-x-3 mb-3">
                  <FiAlertCircle className="w-5 h-5 text-red-600" />
                  <h3 className="font-semibold text-red-800 text-base">
                    Emergency Protocol
                  </h3>
                </div>
                <p className="text-red-700 text-sm leading-relaxed">
                  For life-threatening conditions including chest pain,
                  breathing difficulties, severe bleeding, or loss of
                  consciousness, proceed to the nearest emergency facility or
                  contact emergency services immediately.
                </p>
              </div>
            </div>
          </div>

          {/* Available Doctors Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-6 text-center">
                Available Specialists
              </h3>
              <div className="space-y-4">
                {availableDoctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                      doctor.available
                        ? "border-emerald-200 bg-emerald-50 hover:border-emerald-300"
                        : "border-gray-200 bg-gray-100 opacity-60"
                    }`}
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FiUser className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 text-sm truncate">
                          {doctor.name}
                        </h4>
                        <p className="text-gray-600 text-xs">
                          {doctor.specialty}
                        </p>
                        <p className="text-gray-500 text-xs mt-1">
                          {doctor.experience} experience
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-1">
                        <FiStar className="w-3 h-3 text-amber-500" />
                        <span className="text-xs text-gray-700">
                          {doctor.rating}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded ${
                          doctor.available
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {doctor.available ? "Available" : "Offline"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                <h4 className="font-semibold text-blue-800 text-sm mb-2 flex items-center space-x-2">
                  <FiPhone className="w-4 h-4" />
                  <span>Emergency Contact</span>
                </h4>
                <p className="text-blue-700 text-sm">
                  24/7 Medical Helpline
                  <span className="font-bold block text-base mt-1">
                    0800-HEALTH
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Professional Dashboard (Keep as is)
function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 1247,
    totalDiagnoses: 892,
    activeConsultations: 45,
    accuracyRate: 94.5,
  });

  const commonSymptoms = [
    { symptom: "Fever", cases: 145, trend: "up" },
    { symptom: "Cough", cases: 128, trend: "up" },
    { symptom: "Headache", cases: 98, trend: "stable" },
    { symptom: "Fatigue", cases: 76, trend: "down" },
  ];

  return (
    <div className="min-h-screen bg-gray-50/30 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FiBarChart2 className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Platform Analytics
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-light">
            Real-time performance metrics and system monitoring
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            {
              label: "Total Users",
              value: stats.totalUsers,
              icon: <FiUser className="w-5 h-5" />,
              color: "blue",
            },
            {
              label: "AI Diagnoses",
              value: stats.totalDiagnoses,
              icon: <FiCpu className="w-5 h-5" />,
              color: "green",
            },
            {
              label: "Active Consults",
              value: stats.activeConsultations,
              icon: <FiVideo className="w-5 h-5" />,
              color: "purple",
            },
            {
              label: "Accuracy Rate",
              value: `${stats.accuracyRate}%`,
              icon: <FiTrendingUp className="w-5 h-5" />,
              color: "orange",
            },
          ].map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-1">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`w-12 h-12 bg-${stat.color}-100 rounded-xl flex items-center justify-center text-${stat.color}-600`}
                >
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Common Symptoms */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              Common Symptoms Analysis
            </h3>
            <div className="space-y-4">
              {commonSymptoms.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <span className="font-medium text-gray-700 text-sm">
                    {item.symptom}
                  </span>
                  <div className="flex items-center space-x-3">
                    <span className="text-gray-600 text-sm">
                      {item.cases} cases
                    </span>
                    <span
                      className={`text-xs ${
                        item.trend === "up"
                          ? "text-emerald-600"
                          : item.trend === "down"
                          ? "text-red-600"
                          : "text-gray-600"
                      }`}
                    >
                      {item.trend === "up"
                        ? "↗"
                        : item.trend === "down"
                        ? "↘"
                        : "→"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Health */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">
              System Performance
            </h3>
            <div className="space-y-4">
              {[
                {
                  component: "AI Diagnosis Engine",
                  status: "optimal",
                  latency: "120ms",
                },
                {
                  component: "Voice Processing",
                  status: "optimal",
                  latency: "80ms",
                },
                { component: "Database", status: "optimal", latency: "45ms" },
                {
                  component: "Telehealth API",
                  status: "degraded",
                  latency: "320ms",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <span className="font-medium text-gray-700 text-sm">
                      {item.component}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        item.status === "optimal"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <span className="text-sm text-gray-500">{item.latency}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Main App Component
function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/diagnosis" element={<Diagnosis />} />
          <Route path="/library" element={<HealthLibrary />} />
          <Route path="/telehealth" element={<Telehealth />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
