const axios = require('axios');

const generateResponse = async (data) => {
  // Call to an AI API, e.g., ChatGPT, Gemini, etc.
  const response = await axios.post('AI_API_URL', data);
  return response.data;
};

module.exports = { generateResponse };
