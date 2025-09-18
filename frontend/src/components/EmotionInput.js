import React, { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import Sentiment from "sentiment";
import './EmotionInput.css';


const sentiment = new Sentiment();

export default function EmotionInput({ onDetected }) {
  const videoRef = useRef();
  const recognitionRef = useRef(null);

  // State for the new tabbed UI
  const [activeTab, setActiveTab] = useState('face'); // 'face', 'speech', or 'text'
  
  // States from your original working code
  const [loadingModels, setLoadingModels] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [text, setText] = useState("");
  const [detectedEmotion, setDetectedEmotion] = useState(null);

  // --- Initialize Speech Recognition ---
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = "en-US";
      
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setText(transcript);
        const sres = sentiment.analyze(transcript);
        const emo = sres.score > 0 ? "happy" : sres.score < 0 ? "sad" : "neutral";
        setDetectedEmotion(emo);
        if (onDetected) onDetected(emo);
      };
      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        alert(`Speech recognition error: ${event.error}. Please ensure microphone access is allowed.`);
        setIsRecording(false);
      };
      recognition.onend = () => setIsRecording(false);
      
      recognitionRef.current = recognition;
    }
  }, [onDetected]);

  // --- Load Face-API Models ---
  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@latest/model/';
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        setLoadingModels(false);
      } catch (err) {
        console.error("Error loading face models from CDN:", err);
        setLoadingModels(false);
      }
    };
    loadModels();
  }, []);

  // --- Handler Functions ---
  const handleTabClick = (tab) => {
    setDetectedEmotion(null); // Reset on tab switch
    setActiveTab(tab);
  };

  const handleSpeechRecognition = () => {
    if (isRecording || !recognitionRef.current) return;
    try {
      recognitionRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Could not start speech recognition:", error);
      setIsRecording(false);
    }
  };

  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Webcam error:", err);
      alert("Unable to access webcam. Please check permissions.");
    }
  };

  const detectFaceOnce = async () => {
    if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) {
      alert("Please start the camera first.");
      return;
    }
    try {
      const detection = await faceapi.detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();
      if (detection && detection.expressions) {
        const expr = detection.expressions;
        const top = Object.keys(expr).reduce((a, b) => expr[a] > expr[b] ? a : b);
        const map = { happy: "happy", neutral: "neutral", sad: "sad", angry: "angry", surprised: "excited", disgusted: "angry", fearful: "sad" };
        const emo = map[top] || "neutral";
        setDetectedEmotion(emo);
        if (onDetected) onDetected(emo);
      } else {
        alert("No face detected. Please try again.");
      }
    } catch (err) {
      console.error("Face detection error:", err);
      alert("An error occurred during face detection.");
    }
  };

  const handleTextDetect = () => {
    const sres = sentiment.analyze(text || "");
    const emo = sres.score > 0 ? "happy" : (sres.score < 0 ? "sad" : "neutral");
    setDetectedEmotion(emo);
    if (onDetected) onDetected(emo);
  };

  return (
    <div className="input-card">
      <div className="tab-buttons">
        <button onClick={() => handleTabClick('face')} className={activeTab === 'face' ? 'active' : ''}>Face (Webcam)</button>
        <button onClick={() => handleTabClick('speech')} className={activeTab === 'speech' ? 'active' : ''}>Speech (Mic)</button>
        <button onClick={() => handleTabClick('text')} className={activeTab === 'text' ? 'active' : ''}>Text</button>
      </div>

      <div className="tab-content">
        {activeTab === 'face' && (
          <div className="input-section">
            <video ref={videoRef} width="300" height="220" className="video-feed" />
            <div className="button-group">
              <button onClick={startVideo} disabled={loadingModels}>Start Camera</button>
              <button onClick={detectFaceOnce} disabled={loadingModels}>Detect Emotion</button>
            </div>
            <p className="status-text">Models: {loadingModels ? "loading..." : "ready"}</p>
          </div>
        )}
        
        {activeTab === 'speech' && (
          <div className="input-section">
            <button onClick={handleSpeechRecognition} disabled={isRecording || !recognitionRef.current} className="mic-button">
              {isRecording ? "Listening..." : "Start Recording"}
            </button>
            <p className="status-text">Transcribed: {text || "—"}</p>
          </div>
        )}

        {activeTab === 'text' && (
          <div className="input-section">
            <textarea rows={4} cols={35} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type how you feel..." />
            <div className="button-group" style={{marginTop: '16px'}}>
              <button onClick={handleTextDetect}>Detect Emotion</button>
            </div>
          </div>
        )}
      </div>

      {detectedEmotion && (
        <div className="detected-emotion-badge">
          Detected: {detectedEmotion}
        </div>
      )}
    </div>
  );
}
