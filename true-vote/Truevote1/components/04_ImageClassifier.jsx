import React, { useState, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';

const ImageClassifierDemo = () => {
  const [output, setOutput] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [imageUrl, setImageUrl] = useState('');
  const [model, setModel] = useState(null);
  const [loading, setLoading] = useState(false);
  const imageRef = useRef(null);
  const fileInputRef = useRef(null);

  const log = (message) => {
    setOutput(prev => [...prev, message]);
  };

  const clearLog = () => setOutput([]);

  const loadModel = async () => {
    clearLog();
    setLoading(true);
    log("📦 Loading MobileNet model...");
    log("⏳ This model is ~10MB - first load may take a few seconds");
    
    try {
      const loadedModel = await mobilenet.load();
      setModel(loadedModel);
      log("✅ MobileNet model loaded successfully!");
      log("🌐 Model trained on 1000+ object categories from ImageNet");
      log("📸 Ready to classify images!\n");
    } catch (error) {
      log(`❌ Error loading model: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      setImageUrl(e.target.result);
      setPredictions([]);
      log(`📷 Image loaded: ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const classifyImage = async () => {
    if (!model) {
      log("⚠️ Please load the model first!");
      return;
    }

    if (!imageRef.current || !imageUrl) {
      log("⚠️ Please upload an image first!");
      return;
    }

    setLoading(true);
    log("🔍 Classifying image...");
    
    try {
      // Make sure image is loaded
      await new Promise((resolve) => {
        if (imageRef.current.complete) {
          resolve();
        } else {
          imageRef.current.onload = resolve;
        }
      });

      // Run classification
      const classifications = await model.classify(imageRef.current);
      setPredictions(classifications);
      
      log("✅ Classification complete!");
      log(`🏆 Top prediction: ${classifications[0].className} (${(classifications[0].probability * 100).toFixed(1)}% confidence)\n`);
      log("📊 Top 3 predictions:");
      classifications.forEach((pred, idx) => {
        log(`   ${idx + 1}. ${pred.className}: ${(pred.probability * 100).toFixed(1)}%`);
      });
      
    } catch (error) {
      log(`❌ Classification error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const classifyFromUrl = async () => {
    const url = prompt("Enter image URL:", "https://picsum.photos/id/100/300/200");
    if (url) {
      setImageUrl(url);
      setPredictions([]);
      log(`🌐 Loading image from URL: ${url}`);
      // Wait for image to load before classifying
      setTimeout(() => classifyImage(), 500);
    }
  };

  const testWithSampleImages = (type) => {
    let url = '';
    switch(type) {
      case 'dog':
        url = 'https://images.dog.ceo/breeds/hound-afghan/n02088094_1003.jpg';
        break;
      case 'cat':
        url = 'https://cdn2.thecatapi.com/images/MTY5ODU5MQ.jpg';
        break;
      case 'car':
        url = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=300';
        break;
      default:
        return;
    }
    setImageUrl(url);
    setPredictions([]);
    log(`🐕 Using sample ${type} image`);
    setTimeout(() => classifyImage(), 500);
  };

  const displayPredictionBars = () => {
    if (!predictions.length) return null;
    
    return (
      <div className="prediction-bars">
        <h4>Confidence Levels:</h4>
        {predictions.slice(0, 5).map((pred, idx) => (
          <div key={idx} className="prediction-item">
            <div className="prediction-label">{pred.className}</div>
            <div className="prediction-bar-container">
              <div 
                className="prediction-bar" 
                style={{ 
                  width: `${pred.probability * 100}%`,
                  backgroundColor: `hsl(${idx * 30}, 70%, 50%)`
                }}
              >
                {(pred.probability * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="demo">
      <h2>🖼️ Part 4: Image Classification with MobileNet</h2>
      <p>
        Use a pre-trained MobileNet model to recognize objects in images.
        MobileNet is lightweight (only 10MB!) but can identify 1000+ objects.
      </p>
      
      <div className="info-box">
        <h3>🎯 How Transfer Learning Works:</h3>
        <ul>
          <li><strong>Pre-trained model</strong>: MobileNet already learned features from 1.2M images</li>
          <li><strong>Feature extraction</strong>: Model identifies edges, shapes, patterns</li>
          <li><strong>Classification</strong>: Final layer maps features to 1000 categories</li>
          <li><strong>We're using it as-is</strong> (no retraining needed for basic recognition)</li>
        </ul>
      </div>

      <div className="button-group">
        <button onClick={loadModel} className="btn-primary" disabled={loading}>
          {model ? "🔄 Model Loaded" : "📥 Load MobileNet Model"}
        </button>
        
        <button 
          onClick={() => fileInputRef.current.click()} 
          className="btn-secondary"
          disabled={!model}
        >
          📁 Upload Image
        </button>
        
        <button 
          onClick={classifyFromUrl} 
          className="btn-secondary"
          disabled={!model}
        >
          🔗 Image URL
        </button>
      </div>

      <div className="button-group">
        <span style={{ marginRight: '10px' }}>Try samples:</span>
        <button onClick={() => testWithSampleImages('dog')} className="btn-sample" disabled={!model}>
          🐕 Dog
        </button>
        <button onClick={() => testWithSampleImages('cat')} className="btn-sample" disabled={!model}>
          🐱 Cat
        </button>
        <button onClick={() => testWithSampleImages('car')} className="btn-sample" disabled={!model}>
          🚗 Car
        </button>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageUpload}
        accept="image/*"
        style={{ display: 'none' }}
      />

      {imageUrl && (
        <div className="image-container">
          <h3>Input Image:</h3>
          <img 
            ref={imageRef}
            src={imageUrl} 
            alt="To classify"
            className="classify-image"
            crossOrigin="anonymous"
            onError={() => log("❌ Failed to load image. Check URL or CORS settings.")}
          />
          <button onClick={classifyImage} className="btn-primary" disabled={!model || loading}>
            {loading ? "🔍 Classifying..." : "🎯 Classify Image"}
          </button>
        </div>
      )}

      {displayPredictionBars()}

      <div className="output">
        <h3>Classification Log:</h3>
        <pre>{output.join('\n')}</pre>
      </div>

      <div className="info-box">
        <h3>💡 What's happening:</h3>
        <ul>
          <li>Image is resized to 224x224 (MobileNet input size)</li>
          <li>Pixel values normalized to [-1, 1] range</li>
          <li>Model processes image through 28 convolutional layers</li>
          <li>Softmax outputs probabilities for 1000 classes</li>
          <li>Results sorted by confidence score</li>
        </ul>
      </div>
    </div>
  );
};

export default ImageClassifierDemo;
