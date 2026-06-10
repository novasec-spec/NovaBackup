import React, { useState } from 'react';
import TensorsDemo from './components/01_Tensors';
import OperationsDemo from './components/02_Operations';
import LinearRegressionDemo from './components/03_LinearRegression';
import ImageClassifierDemo from './components/04_ImageClassifier';
import TransferLearningDemo from './components/05_TransferLearning';
import './styles.css';

function App() {
  const [activeTab, setActiveTab] = useState('tensors');

  const tabs = [
    { id: 'tensors', name: '1. Tensors', component: TensorsDemo },
    { id: 'operations', name: '2. Operations', component: OperationsDemo },
    { id: 'linear', name: '3. Linear Regression', component: LinearRegressionDemo },
    { id: 'image', name: '4. Image Classifier', component: ImageClassifierDemo },
    { id: 'transfer', name: '5. Transfer Learning', component: TransferLearningDemo }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;

  return (
    <div className="app">
      <header>
        <h1>🧠 TensorFlow.js Learning Guide</h1>
        <p>From tensors to neural networks - progressive examples</p>
      </header>
      
      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? 'active' : ''}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.name}
          </button>
        ))}
      </div>
      
      <div className="demo-container">
        <ActiveComponent />
      </div>
      
      <footer>
        <p>💡 Each example builds on the previous. Start from #1!</p>
      </footer>
    </div>
  );
}

export default App;
