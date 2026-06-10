import React, { useState, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';

const LinearRegressionDemo = () => {
  const [output, setOutput] = useState([]);
  const [chartData, setChartData] = useState(null);
  const modelRef = useRef(null);

  const log = (message) => {
    setOutput(prev => [...prev, message]);
  };

  const clearLog = () => setOutput([]);

  const generateData = () => {
    // Create synthetic data: y = 2x + 3 + noise
    const xs = [];
    const ys = [];
    
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * 10;
      const noise = (Math.random() - 0.5) * 2;
      const y = 2 * x + 3 + noise;
      xs.push(x);
      ys.push(y);
    }
    
    return { xs, ys };
  };

  const createModel = () => {
    // Simple sequential model with one dense layer
    const model = tf.sequential();
    model.add(tf.layers.dense({ units: 1, inputShape: [1] }));
    model.compile({
      optimizer: tf.train.sgd(0.1), // Stochastic gradient descent
      loss: 'meanSquaredError'
    });
    
    return model;
  };

  const trainModel = async () => {
    clearLog();
    log("🧠 Starting Linear Regression Training...\n");
    
    // Generate data
    const { xs, ys } = generateData();
    log(`Generated 100 data points (y = 2x + 3 + noise)`);
    
    // Convert to tensors
    const xsTensor = tf.tensor1d(xs);
    const ysTensor = tf.tensor1d(ys);
    
    // Create model
    const model = createModel();
    modelRef.current = model;
    
    log("Model created: 1 input → 1 output (dense layer)");
    log("Loss function: Mean Squared Error");
    log("Optimizer: SGD (learning rate = 0.1)\n");
    
    // Train the model
    log("Training in progress...");
    const startTime = Date.now();
    
    const history = await model.fit(xsTensor, ysTensor, {
      epochs: 250,
      batchSize: 32,
      verbose: 0,
      callbacks: {
        onEpochEnd: (epoch, logs) => {
          if (epoch % 50 === 0) {
            log(`Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}`);
          }
        }
      }
    });
    
    const endTime = Date.now();
    const trainingTime = ((endTime - startTime) / 1000).toFixed(2);
    
    log(`\n✅ Training complete in ${trainingTime} seconds!`);
    log(`Final loss: ${history.history.loss[history.history.loss.length - 1].toFixed(4)}\n`);
    
    // Get learned weights
    const weights = model.getWeights();
    const slope = await weights[0].data();
    const intercept = await weights[1].data();
    
    log(`📈 Learned equation: y = ${slope[0].toFixed(3)}x + ${intercept[0].toFixed(3)}`);
    log(`🎯 Actual equation: y = 2x + 3`);
    log(`📊 Accuracy: ${(100 - Math.abs(slope[0] - 2) * 25).toFixed(1)}%`);
    
    // Make predictions
    const testX = tf.tensor1d([0, 5, 10]);
    const predictions = await model.predict(testX).array();
    
    log(`\n🔮 Predictions:`);
    log(`  Input 0 → Predicted: ${predictions[0][0].toFixed(2)} (Expected: 3)`);
    log(`  Input 5 → Predicted: ${predictions[1][0].toFixed(2)} (Expected: 13)`);
    log(`  Input 10 → Predicted: ${predictions[2][0].toFixed(2)} (Expected: 23)`);
    
    // Cleanup
    xsTensor.dispose();
    ysTensor.dispose();
    testX.dispose();
  };

  const predictValue = async () => {
    if (!modelRef.current) {
      alert("Please train the model first!");
      return;
    }
    
    const input = parseFloat(prompt("Enter an X value to predict (0-10):", "7"));
    if (isNaN(input)) return;
    
    const inputTensor = tf.tensor2d([[input]]);
    const prediction = await modelRef.current.predict(inputTensor).data();
    
    log(`🔮 Prediction for x = ${input}: ${prediction[0].toFixed(2)}`);
    inputTensor.dispose();
  };

  return (
    <div className="demo">
      <h2>📈 Part 3: Linear Regression</h2>
      <p>
        Train a neural network to find the relationship between X and Y.
        The model learns that y = 2x + 3 by adjusting its weights.
      </p>
      
      <div className="info-box">
        <h3>🎯 How it works:</h3>
        <ul>
          <li><strong>Forward pass</strong>: Model predicts using current weights</li>
          <li><strong>Loss calculation</strong>: How wrong was the prediction?</li>
          <li><strong>Backpropagation</strong>: Calculate how to adjust weights</li>
          <li><strong>Optimization</strong>: Update weights to reduce loss</li>
        </ul>
      </div>
      
      <div className="button-group">
        <button onClick={trainModel} className="btn-primary">
          🚀 Train Linear Model
        </button>
        
        <button onClick={predictValue} className="btn-secondary">
          🔮 Make a Prediction
        </button>
      </div>
      
      <div className="output">
        <h3>Training Log:</h3>
        <pre>{output.join('\n')}</pre>
      </div>
    </div>
  );
};

export default LinearRegressionDemo;
