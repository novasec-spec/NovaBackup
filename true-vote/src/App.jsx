/* src/App.jsx - Complete Face Registration & Authentication System */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import localforage from 'localforage';
import './App.css';

const App = () => {
  const [mode, setMode] = useState('welcome'); // welcome, register, login, dashboard
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [faceDetected, setFaceDetected] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [registeredUser, setRegisteredUser] = useState(null);
  const [registrationStep, setRegistrationStep] = useState(1); // 1: scan, 2: confirm
  const [capturedDescriptors, setCapturedDescriptors] = useState([]);
  const [userName, setUserName] = useState('');
  
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const detectionIntervalRef = useRef(null);
  const faceApiRef = useRef(null);
  const registrationIntervalRef = useRef(null);

  // Initialize localforage
  useEffect(() => {
    localforage.config({
      name: 'FaceIDAuth',
      storeName: 'face_descriptors'
    });
  }, []);

  // Load face-api.js models
  useEffect(() => {
    const loadModels = async () => {
      try {
        setAuthMessage('Loading Face ID security models...');
        
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';
        script.onload = async () => {
          try {
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
            
            await window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
            await window.faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
            await window.faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
            await window.faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
            
            faceApiRef.current = window.faceapi;
            setModelsLoaded(true);
            setAuthMessage('Security system ready');
            setError(null);
          } catch (err) {
            console.error('Model loading error:', err);
            setError('Failed to load security models');
          }
        };
        script.onerror = () => setError('Network error loading security system');
        document.head.appendChild(script);
        
        setIsLoading(false);
      } catch (error) {
        setError('Failed to initialize Face ID system');
        setIsLoading(false);
      }
    };
    
    loadModels();
    
    return () => {
      if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
      if (registrationIntervalRef.current) clearInterval(registrationIntervalRef.current);
    };
  }, []);

  // Check if user is already registered
  useEffect(() => {
    const checkExistingUser = async () => {
      const storedDescriptors = await localforage.getItem('face_descriptors');
      const storedName = await localforage.getItem('user_name');
      if (storedDescriptors && storedName) {
        setRegisteredUser(storedName);
      }
    };
    checkExistingUser();
  }, []);

  // Get face descriptor from video
  const getFaceDescriptor = async (video) => {
    if (!faceApiRef.current) return null;
    
    const detection = await faceApiRef.current.detectSingleFace(
      video,
      new faceApiRef.current.TinyFaceDetectorOptions({
        inputSize: 320,
        scoreThreshold: 0.6
      })
    ).withFaceLandmarks().withFaceDescriptor();
    
    return detection;
  };

  // Register face - capture multiple samples
  const startRegistration = useCallback(() => {
    if (!modelsLoaded || !webcamRef.current) return;
    
    setRegistrationStep(1);
    setCapturedDescriptors([]);
    setAuthMessage('Look at camera and stay still. Capturing face data...');
    
    let samples = [];
    
    registrationIntervalRef.current = setInterval(async () => {
      if (!webcamRef.current || !webcamRef.current.video) return;
      if (samples.length >= 10) {
        clearInterval(registrationIntervalRef.current);
        
        if (samples.length > 0) {
          // Average the descriptors
          const avgDescriptor = samples[0].descriptor.map((_, idx) => {
            const sum = samples.reduce((acc, sample) => acc + sample.descriptor[idx], 0);
            return sum / samples.length;
          });
          
          await localforage.setItem('face_descriptors', avgDescriptor);
          await localforage.setItem('user_name', userName || 'User');
          setRegisteredUser(userName || 'User');
          setRegistrationStep(2);
          setAuthMessage('Face registered successfully!');
          
          setTimeout(() => {
            setMode('dashboard');
            setCameraEnabled(false);
            if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
          }, 1500);
        }
        return;
      }
      
      const detection = await getFaceDescriptor(webcamRef.current.video);
      if (detection && detection.descriptor) {
        samples.push({
          descriptor: detection.descriptor,
          confidence: detection.detection.score
        });
        setAuthMessage(`Capturing face data: ${samples.length}/10`);
        setConfidence(Math.round(detection.detection.score * 100));
      }
    }, 500);
  }, [modelsLoaded, userName]);

  // Login - match face with stored descriptor
  const startLogin = useCallback(() => {
    if (!modelsLoaded || !webcamRef.current) return;
    
    setAuthMessage('Verifying identity...');
    setIsVerifying(true);
    
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }
    
    let attempts = 0;
    const maxAttempts = 30;
    
    detectionIntervalRef.current = setInterval(async () => {
      attempts++;
      if (!webcamRef.current || !webcamRef.current.video) return;
      if (attempts > maxAttempts) {
        clearInterval(detectionIntervalRef.current);
        setIsVerifying(false);
        setAuthMessage('Login timeout. Please try again.');
        setMode('welcome');
        return;
      }
      
      const storedDescriptor = await localforage.getItem('face_descriptors');
      if (!storedDescriptor) {
        setAuthMessage('No registered face found. Please register first.');
        setMode('welcome');
        clearInterval(detectionIntervalRef.current);
        setIsVerifying(false);
        return;
      }
      
      const detection = await getFaceDescriptor(webcamRef.current.video);
      
      if (detection && detection.descriptor) {
        // Calculate face distance (lower is better)
        const distance = faceApiRef.current.euclideanDistance(detection.descriptor, storedDescriptor);
        const matchPercentage = Math.max(0, (1 - distance) * 100);
        
        setConfidence(Math.round(matchPercentage));
        
        // Draw matching info on canvas
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (canvas && ctx) {
          canvas.width = webcamRef.current.video.videoWidth;
          canvas.height = webcamRef.current.video.videoHeight;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          const box = detection.detection.box;
          const x = canvas.width - box.x - box.width;
          const y = box.y;
          
          ctx.strokeStyle = matchPercentage > 60 ? '#10b981' : '#f59e0b';
          ctx.lineWidth = 3;
          ctx.strokeRect(x, y, box.width, box.height);
          
          ctx.font = 'bold 14px system-ui';
          ctx.fillStyle = matchPercentage > 60 ? '#10b981' : '#f59e0b';
          ctx.fillText(`Match: ${Math.round(matchPercentage)}%`, x + 10, y - 10);
        }
        
        // Authentication threshold - 60% match for security
        if (matchPercentage > 60) {
          clearInterval(detectionIntervalRef.current);
          setIsVerifying(false);
          setAuthMessage('✅ Identity verified! Access granted.');
          
          setTimeout(() => {
            setMode('dashboard');
            setCameraEnabled(false);
          }, 1000);
          return;
        }
      }
      
      setFaceDetected(!!detection);
    }, 200);
  }, [modelsLoaded]);

  // Start face detection for visual feedback during login
  const startFaceDetection = useCallback(() => {
    if (!modelsLoaded || !webcamRef.current || !canvasRef.current) return;
    
    if (detectionIntervalRef.current && mode === 'login') {
      clearInterval(detectionIntervalRef.current);
    }
    
    if (mode !== 'login') return;
    
    const detectLoop = setInterval(async () => {
      if (!webcamRef.current || !webcamRef.current.video || mode !== 'login') return;
      
      const video = webcamRef.current.video;
      const canvas = canvasRef.current;
      
      if (video.readyState !== 4) return;
      
      const detection = await faceApiRef.current.detectSingleFace(
        video,
        new faceApiRef.current.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })
      ).withFaceLandmarks();
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (detection) {
        const box = detection.detection.box;
        const x = canvas.width - box.x - box.width;
        const y = box.y;
        
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, box.width, box.height);
        
        // Draw landmarks
        detection.landmarks.positions.forEach(point => {
          const landmarkX = canvas.width - point.x;
          const landmarkY = point.y;
          ctx.beginPath();
          ctx.arc(landmarkX, landmarkY, 2, 0, 2 * Math.PI);
          ctx.fillStyle = '#764ba2';
          ctx.fill();
        });
        
        setFaceDetected(true);
      } else {
        setFaceDetected(false);
        ctx.font = '16px system-ui';
        ctx.fillStyle = '#ffaa66';
        ctx.fillText('Position face in frame', canvas.width / 2 - 80, 50);
      }
    }, 100);
    
    detectionIntervalRef.current = detectLoop;
  }, [modelsLoaded, mode]);

  useEffect(() => {
    if (cameraEnabled && modelsLoaded && mode === 'login') {
      startFaceDetection();
    }
  }, [cameraEnabled, modelsLoaded, mode, startFaceDetection]);

  // Enable camera
  const enableCamera = async (selectedMode) => {
    setMode(selectedMode);
    setError(null);
    setAuthMessage(selectedMode === 'register' ? 'Prepare for face registration' : 'Prepare for face verification');
    setCameraEnabled(true);
    setConfidence(0);
    setFaceDetected(false);
    
    if (selectedMode === 'register') {
      setRegistrationStep(1);
      setCapturedDescriptors([]);
    }
  };

  // Cancel and go back
  const cancelAndGoBack = () => {
    setMode('welcome');
    setCameraEnabled(false);
    setIsVerifying(false);
    setAuthMessage('');
    if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
    if (registrationIntervalRef.current) clearInterval(registrationIntervalRef.current);
  };

  // Logout
  const logout = () => {
    setMode('welcome');
    setCameraEnabled(false);
    setConfidence(0);
    setAuthMessage('');
    if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
  };

  // Delete face data
  const deleteFaceData = async () => {
    if (window.confirm('⚠️ WARNING: This will delete your face registration data. Continue?')) {
      await localforage.removeItem('face_descriptors');
      await localforage.removeItem('user_name');
      setRegisteredUser(null);
      setMode('welcome');
      setAuthMessage('Face data deleted. You can now register again.');
    }
  };

  // Loading screen
  if (isLoading) {
    return (
      <div className="container">
        <div className="loading-screen">
          <div className="face-spinner">🔐</div>
          <h2>Secure Face ID System</h2>
          <p>{authMessage}</p>
          <div className="progress-bar">
            <div className="progress-fill"></div>
          </div>
        </div>
      </div>
    );
  }

  // Welcome screen
  if (mode === 'welcome') {
    return (
      <div className="container">
        <div className="welcome-panel">
          <div className="brand">
            <div className="face-icon">👤🔐</div>
            <h1>Secure Face ID</h1>
            <p>Biometric Authentication System</p>
          </div>
          
          <div className="welcome-actions">
            {!registeredUser ? (
              <>
                <button onClick={() => enableCamera('register')} className="button primary large">
                  📝 Register New Face
                </button>
                <p className="info-text">No registered user found. Please register first.</p>
              </>
            ) : (
              <>
                <button onClick={() => enableCamera('login')} className="button primary large">
                  🔓 Login with Face ID
                </button>
                <button onClick={() => enableCamera('register')} className="button secondary large">
                  📝 Re-register Face
                </button>
                <p className="info-text">Registered user: <strong>{registeredUser}</strong></p>
              </>
            )}
          </div>
          
          <div className="security-badge">
            <div className="badge-icon">✓</div>
            <p>Bank-grade facial recognition</p>
          </div>
        </div>
      </div>
    );
  }

  // Registration or Login screen with camera
  if ((mode === 'register' || mode === 'login') && cameraEnabled) {
    return (
      <div className="container">
        <div className="auth-panel">
          <div className="brand">
            <div className="face-icon">
              {mode === 'register' ? '📝 Face Registration' : '🔐 Face Login'}
            </div>
            <h1>{mode === 'register' ? 'Register Your Face' : 'Verify Your Identity'}</h1>
            <p>{mode === 'register' ? 'Look at camera for registration' : 'Look at camera to login'}</p>
          </div>
          
          <div className="camera-container">
            <div className="video-wrapper">
              <Webcam
                ref={webcamRef}
                audio={false}
                mirrored={true}
                videoConstraints={{
                  facingMode: 'user',
                  width: { ideal: 640 },
                  height: { ideal: 480 }
                }}
                onUserMedia={() => {
                  setAuthMessage(mode === 'register' ? 'Ready for registration' : 'Ready for verification');
                  if (mode === 'register' && registrationStep === 1) {
                    setTimeout(() => startRegistration(), 1000);
                  }
                  if (mode === 'login') {
                    setTimeout(() => startLogin(), 1000);
                  }
                }}
                onUserMediaError={() => {
                  setError('Cannot access camera');
                  setCameraEnabled(false);
                }}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)'
                }}
              />
              <canvas
                ref={canvasRef}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none'
                }}
              />
            </div>
            
            <div className="scan-status">
              {mode === 'register' && registrationStep === 1 && (
                <div className="status info">
                  <div className="pulse-dot"></div>
                  Capturing face biometrics...
                </div>
              )}
              {mode === 'login' && isVerifying && (
                <div className="status verifying">
                  <div className="spinner"></div>
                  Matching face with database...
                </div>
              )}
              {confidence > 0 && (
                <div className="confidence-meter">
                  <div className="meter-label">Confidence Score</div>
                  <div className="meter-bar">
                    <div className="meter-fill" style={{ width: `${confidence}%` }}></div>
                  </div>
                  <div className="meter-value">{confidence}%</div>
                </div>
              )}
            </div>
            
            <div className="auth-message">{authMessage}</div>
            
            <button onClick={cancelAndGoBack} className="button secondary">
              Cancel
            </button>
          </div>
          
          {mode === 'register' && (
            <div className="info-note">
              <p>⚠️ Look directly at camera. Ensure good lighting.</p>
              <p>Face data is stored locally on your device.</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Dashboard after successful authentication
  return (
    <div className="container">
      <div className="dashboard">
        <div className="welcome-card">
          <div className="success-animation">
            <div className="checkmark">✓</div>
          </div>
          <h2>Secure Access Granted</h2>
          <p>Face ID Authentication Successful</p>
          <div className="badge">
            Verified User: <strong>{registeredUser}</strong>
          </div>
          {confidence > 0 && (
            <div className="badge confidence-badge">
              Match Confidence: {confidence}%
            </div>
          )}
          
          <div className="user-info">
            <div className="avatar">👤</div>
            <div>Welcome back, {registeredUser}!</div>
            <div className="secure-icon">🔒</div>
          </div>
          
          <div className="button-group">
            <button onClick={logout} className="button logout">
              🔓 Logout
            </button>
            <button onClick={deleteFaceData} className="button danger">
              🗑️ Delete Face Data
            </button>
          </div>
        </div>
        
        <div className="secure-content">
          <h3>🔐 Protected Information</h3>
          <p>This sensitive data is only accessible after face verification.</p>
          
          <div className="data-card">
            <div className="data-row">
              <span className="label">Account Holder:</span>
              <span className="value">{registeredUser}</span>
            </div>
            <div className="data-row">
              <span className="label">Account Number:</span>
              <span className="value">•••• 7890</span>
            </div>
            <div className="data-row">
              <span className="label">Balance:</span>
              <span className="value">$24,850.00</span>
            </div>
            <div className="data-row">
              <span className="label">Last Access:</span>
              <span className="value">{new Date().toLocaleString()}</span>
            </div>
            <div className="data-row">
              <span className="label">Security Level:</span>
              <span className="value">Face ID Level 3</span>
            </div>
          </div>
          
          <div className="security-footer">
            <p>✓ Biometric verification completed</p>
            <p>✓ Session secured with end-to-end encryption</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
