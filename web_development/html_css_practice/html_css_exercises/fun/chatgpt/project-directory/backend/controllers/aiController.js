const getAIResponse = (req, res) => {
  const userPrompt = req.body.prompt;
  const aiResponse = `Generated AI Response for: ${userPrompt}`; // Simulated response
  res.json({ response: aiResponse });
};

module.exports = { getAIResponse };
