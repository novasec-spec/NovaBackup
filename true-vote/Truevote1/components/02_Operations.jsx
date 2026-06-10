import React, { useState } from 'react';
import * as tf from '@tensorflow/tfjs';

const OperationsDemo = () => {
  const [output, setOutput] = useState([]);
  const [result, setResult] = useState(null);

  const log = (message) => {
    setOutput(prev => [...prev, message]);
  };

  const clearLog = () => setOutput([]);

  const runOperations = async () => {  // ← Added 'async' here
    clearLog();
    
    // Use tf.tidy for automatic memory cleanup
    await tf.tidy(async () => {  // ← Made this async too
      log("=== TENSOR OPERATIONS ===\n");
      
      // 1. Basic arithmetic
      log("1. Basic arithmetic:");
      const a = tf.tensor1d([1, 2, 3]);
      const b = tf.tensor1d([4, 5, 6]);
      
      const sum = a.add(b);
      const diff = a.sub(b);
      const product = a.mul(b);
      const quotient = a.div(b);
      
      log(`  a = [1,2,3], b = [4,5,6]`);
      log(`  a + b = ${sum.toString()}`);
      log(`  a - b = ${diff.toString()}`);
      log(`  a * b = ${product.toString()}`);
      log(`  a / b = ${quotient.toString()}\n`);
      
      // 2. Matrix multiplication
      log("2. Matrix multiplication:");
      const matrixA = tf.tensor2d([[1, 2], [3, 4]]);
      const matrixB = tf.tensor2d([[5, 6], [7, 8]]);
      const matrixProduct = matrixA.matMul(matrixB);
      
      log(`  A = [[1,2],[3,4]]`);
      log(`  B = [[5,6],[7,8]]`);
      log(`  A × B = \n${matrixProduct.toString()}\n`);
      
      // 3. Statistical operations - Fixed await usage
      log("3. Statistics:");
      const data = tf.tensor1d([10, 20, 30, 40, 50]);
      const mean = data.mean();
      const variance = data.variance();
      const stdDev = data.std();
      const max = data.max();
      const min = data.min();
      const sum_all = data.sum();
      
      // Get values with await (now inside async function)
      const meanVal = await mean.data();
      const varianceVal = await variance.data();
      const stdDevVal = await stdDev.data();
      const maxVal = await max.data();
      const minVal = await min.data();
      const sumVal = await sum_all.data();
      
      log(`  Data: [10,20,30,40,50]`);
      log(`  Mean: ${meanVal[0]}`);
      log(`  Variance: ${varianceVal[0]}`);
      log(`  Standard deviation: ${stdDevVal[0]}`);
      log(`  Max: ${maxVal[0]}`);
      log(`  Min: ${minVal[0]}`);
      log(`  Sum: ${sumVal[0]}\n`);
      
      // 4. Reshaping
      log("4. Reshaping tensors:");
      const flat = tf.tensor1d([1, 2, 3, 4, 5, 6]);
      const reshaped2x3 = flat.reshape([2, 3]);
      const reshaped3x2 = flat.reshape([3, 2]);
      
      log(`  Original (6): ${flat.toString()}`);
      log(`  Reshape to 2x3: \n${reshaped2x3.toString()}`);
      log(`  Reshape to 3x2: \n${reshaped3x2.toString()}\n`);
      
      // 5. Indexing and slicing
      log("5. Slicing:");
      const matrix = tf.tensor2d([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);
      const firstRow = matrix.slice([0, 0], [1, 3]);
      const firstColumn = matrix.slice([0, 0], [3, 1]);
      const center = matrix.slice([1, 1], [1, 1]);
      
      log(`  Matrix 3x3:\n${matrix.toString()}`);
      log(`  First row: ${firstRow.toString()}`);
      log(`  First column: ${firstColumn.toString()}`);
      log(`  Center element: ${center.toString()}\n`);
      
      // 6. Normalization
      log("6. Normalization:");
      const unnormalized = tf.tensor1d([1, 2, 3, 4, 100]);
      const normalized = unnormalized.sub(unnormalized.min()).div(
        unnormalized.max().sub(unnormalized.min())
      );
      
      log(`  Original: ${unnormalized.toString()}`);
      log(`  Normalized [0-1]: ${normalized.toString()}`);
    });
  };

  const runInteractive = async () => {
    // Interactive example: Pythagorean theorem in tensor form
    const sides = tf.tensor1d([3, 4]);
    const squares = sides.square();
    const sumSquares = squares.sum();
    const hypotenuse = sumSquares.sqrt();
    
    const hypValue = await hypotenuse.data();
    setResult(`Hypotenuse for sides 3 and 4: ${hypValue[0]}`);
    
    // Cleanup
    sides.dispose();
    squares.dispose();
    sumSquares.dispose();
    hypotenuse.dispose();
  };

  return (
    <div className="demo">
      <h2>⚙️ Part 2: Tensor Operations</h2>
      <p>
        Tensors support mathematical operations like addition, multiplication,
        reshaping, and statistics - all optimized for GPU computation.
      </p>
      
      <div className="info-box">
        <h3>🎯 Operation Categories:</h3>
        <ul>
          <li><strong>Arithmetic</strong>: add, sub, mul, div</li>
          <li><strong>Linear Algebra</strong>: matMul, transpose, inverse</li>
          <li><strong>Statistics</strong>: mean, variance, std, max, min</li>
          <li><strong>Transformations</strong>: reshape, slice, concat</li>
        </ul>
      </div>
      
      <button onClick={runOperations} className="btn-primary">
        🚀 Run Operations Demo
      </button>
      
      <button onClick={runInteractive} className="btn-secondary" style={{ marginLeft: '10px' }}>
        📐 Calculate Hypotenuse
      </button>
      
      {result && <div className="result">{result}</div>}
      
      <div className="output">
        <h3>Output:</h3>
        <pre>{output.join('\n')}</pre>
      </div>
    </div>
  );
};

export default OperationsDemo;
