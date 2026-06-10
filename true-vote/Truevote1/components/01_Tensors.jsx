import React, { useState, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';

const TensorsDemo = () => {
  const [output, setOutput] = useState([]);

  const log = (message) => {
    setOutput(prev => [...prev, message]);
  };

  const clearLog = () => setOutput([]);

  useEffect(() => {
    // Enable TensorFlow logging
    tf.env().set('DEBUG', true);
  }, []);

  const demonstrateTensors = async () => {
    clearLog();
    log("=== TENSOR BASICS ===\n");

    // 1. Creating tensors
    log("1. Creating tensors:");
    const scalar = tf.scalar(3.14);
    const vector = tf.tensor1d([1, 2, 3, 4]);
    const matrix = tf.tensor2d([[1, 2], [3, 4]]);
    const cube = tf.tensor3d([[[1], [2]], [[3], [4]]]);
    
    log(`  Scalar: shape=${scalar.shape}, value=${await scalar.data()}`);
    log(`  Vector: shape=${vector.shape}, values=[1,2,3,4]`);
    log(`  Matrix: shape=${matrix.shape}`);
    log(`  3D Cube: shape=${cube.shape}\n`);

    // 2. Tensor properties
    log("2. Tensor properties:");
    log(`  Shape: ${matrix.shape}`);
    log(`  Rank (dimensions): ${matrix.rank}`);
    log(`  Size (total elements): ${matrix.size}`);
    log(`  Data type: ${matrix.dtype}\n`);

    // 3. Different creation methods
    log("3. Creation methods:");
    const zeros = tf.zeros([2, 3]);
    const ones = tf.ones([2, 3]);
    const random = tf.randomNormal([2, 3]);
    
    log(`  zeros(2,3): shape=${zeros.shape}`);
    log(`  ones(2,3): shape=${ones.shape}`);
    log(`  randomNormal(2,3): shape=${random.shape}\n`);

    // 4. Memory management
    log("4. Memory management:");
    log("  Tensors use GPU memory - dispose when done!");
    const tempTensor = tf.tensor1d([1,2,3]);
    log(`  Before dispose: ${tempTensor.isDisposed ? 'disposed' : 'alive'}`);
    tempTensor.dispose();
    log(`  After dispose: ${tempTensor.isDisposed ? 'disposed' : 'alive'}`);
    log("  💡 Use tf.tidy() for automatic cleanup\n");

    // 5. Converting to JavaScript
    log("5. Converting to JavaScript:");
    const data = [5, 6, 7, 8];
    const tensor = tf.tensor1d(data);
    const array = await tensor.array();
    const json = tensor.toJSON();
    
    log(`  Original: ${data}`);
    log(`  Tensor → Array: ${array}`);
    log(`  Tensor shape in JSON: ${json.shape}`);

    // Cleanup
    tf.dispose([scalar, vector, matrix, cube, zeros, ones, random, tensor]);
  };

  return (
    <div className="demo">
      <h2>📐 Part 1: Understanding Tensors</h2>
      <p>
        <strong>Tensors</strong> are the core data structure in ML - like arrays 
        that can run on GPUs. They have shape, rank, and data type.
      </p>
      
      <div className="info-box">
        <h3>🎯 Key Concepts:</h3>
        <ul>
          <li><strong>Scalar</strong> = 0D tensor (single number)</li>
          <li><strong>Vector</strong> = 1D tensor (list of numbers)</li>
          <li><strong>Matrix</strong> = 2D tensor (table of numbers)</li>
          <li><strong>Higher dimensions</strong> = 3D, 4D tensors (images, videos)</li>
        </ul>
      </div>
      
      <button onClick={demonstrateTensors} className="btn-primary">
        🚀 Run Tensor Demo
      </button>
      
      <div className="output">
        <h3>Output:</h3>
        <pre>{output.join('\n')}</pre>
      </div>
    </div>
  );
};

export default TensorsDemo;
