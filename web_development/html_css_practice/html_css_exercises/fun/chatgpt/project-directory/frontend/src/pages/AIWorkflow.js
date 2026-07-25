import React, { useState } from 'react';
import axios from 'axios';

const AIWorkflow = () => {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState('');

  const handleInputChange = (e) => {
    setInput(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const result = await axios.post('http://localhost:3000/ai/generate', {
        prompt: input
      });
      setResponse(result.data.response);
    } catch (error) {
      console.error('Error generating AI response:', error);
    }
  };

  return (
    <div>
      <h2>AI Workflow</h2>
      <form onSubmit={handleSubmit}>
        <input
          type='text'
          value={input}
          onChange={handleInputChange}
          placeholder='Enter your query'
        />
        <button type='submit'>Generate Response</button>
      </form>
      <div>{response && <p>AI Response: {response}</p>}</div>
    </div>
  );
};

export default AIWorkflow;
