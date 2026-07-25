import express from 'express';
import { WorkflowEngine } from './workflow/WorkflowEngine';
import { OpenAIAdapter } from './models/OpenAIAdapter';

const app = express();
app.use(express.json());

const workflowEngine = new WorkflowEngine();

// Register models
workflowEngine.registerModel('openai', new OpenAIAdapter({
  apiKey: process.env.OPENAI_API_KEY || '',
}));

app.post('/api/workflow/execute', async (req, res) => {
  try {
    const results = await workflowEngine.executeWorkflow(req.body.steps);
    res.json({ success: true, results: Object.fromEntries(results) });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
