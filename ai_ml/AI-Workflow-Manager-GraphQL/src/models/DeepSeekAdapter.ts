import { BaseAIModel, AIModelConfig } from './BaseAIModel';
import axios from 'axios';

export class DeepSeekAdapter extends BaseAIModel {
  private client: any;

  constructor(config: AIModelConfig) {
    super(config);
    this.client = axios.create({
      baseURL: config.baseUrl || 'https://api.deepseek.com/v1',
      headers: { 'Authorization': `Bearer ${config.apiKey}` }
    });
  }

  async generateText(prompt: string): Promise<string> {
    const response = await this.client.post('/chat/completions', {
      model: this.config.modelName || 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }]
    });
    return response.data.choices[0].message.content;
  }

  async generateImage(prompt: string): Promise<Buffer> {
    throw new Error('Image generation not supported by DeepSeek');
  }

  async generateVideo(prompt: string): Promise<Buffer> {
    throw new Error('Video generation not supported by DeepSeek');
  }
}
