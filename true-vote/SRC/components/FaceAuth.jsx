import { useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import * as faceapi from "face-api.js";
import { motion } from "framer-motion";

export default function FaceAuth({ onSuccess, onRegister, mode = "verify" }) {
  const webcamRef = useRef(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [message, setMessage] = useState("Loading AI models...");
  const [loading, setLoading] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    const MODEL_URL = "/models";
    
    try {
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
      await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
      
      setModelsLoaded(true);
      setMessage("Ready");
    } catch (error) {
      console.error("Failed to load models:", error);
      setMessage("Failed to load face detection models");
    }
  };

  const getFaceDescriptor = async () => {
    const video = webcamRef.current?.video;
    if (!video) return null;

    const detection = await faceapi
      .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor();

    return detection;
  };

  const handleRegister = async () => {
    if (!modelsLoaded) {
      setMessage("Models still loading...");
      return;
    }

    setLoading(true);
    setMessage("Scanning face...");

    try {
      const detection = await getFaceDescriptor();
      
      if (!detection) {
        setMessage("No face detected. Please look at the camera.");
        setLoading(false);
        return;
      }

      const descriptor = Array.from(detection.descriptor);
      setMessage("Face registered successfully!");
      
      if (onRegister) {
        onRegister(descriptor);
      }
    } catch (error) {
      console.error("Registration failed:", error);
      setMessage("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!modelsLoaded) {
      setMessage("Models still loading...");
      return;
    }

    setLoading(true);
    setMessage("Verifying face...");

    try {
      const detection = await getFaceDescriptor();
      
      if (!detection) {
        setMessage("No face detected. Please look at the camera.");
        setLoading(false);
        return;
      }

      const descriptor = Array.from(detection.descriptor);
      setMessage("Face detected, verifying...");
      
      if (onSuccess) {
        onSuccess(descriptor);
      }
    } catch (error) {
      console.error("Verification failed:", error);
      setMessage("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="face-auth-container"
    >
      <div className="webcam-container">
        <Webcam
          ref={webcamRef}
          audio={false}
          screenshotFormat="image/jpeg"
          videoConstraints={{ facingMode: "user" }}
          mirrored={true}
        />
      </div>

      <div className="face-status">
        <div className={`status-indicator ${modelsLoaded ? "loaded" : "loading"}`} />
        <span>{message}</span>
      </div>

      <div className="face-buttons">
        {mode === "register" && (
          <button
            className="btn-primary"
            onClick={handleRegister}
            disabled={!modelsLoaded || loading}
          >
            {loading ? "Registering..." : "Register Face"}
          </button>
        )}
        
        {mode === "verify" && (
          <button
            className="btn-primary"
            onClick={handleVerify}
            disabled={!modelsLoaded || loading}
          >
            {loading ? "Verifying..." : "Verify Face"}
          </button>
        )}
      </div>

      <style jsx>{`
        .face-auth-container {
          margin-top: 20px;
        }
        
        .webcam-container {
          border-radius: 16px;
          overflow: hidden;
          background: #1e293b;
          margin-bottom: 15px;
        }
        
        .face-status {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 15px;
          padding: 10px;
          background: #1e293b;
          border-radius: 8px;
          font-size: 14px;
        }
        
        .status-indicator {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }
        
        .status-indicator.loaded {
          background: #22c55e;
          animation: pulse 2s infinite;
        }
        
        .status-indicator.loading {
          background: #f59e0b;
          animation: pulse 1s infinite;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .face-buttons {
          display: flex;
          gap: 10px;
        }
        
        .face-buttons button {
          flex: 1;
        }
      `}</style>
    </motion.div>
  );
}
