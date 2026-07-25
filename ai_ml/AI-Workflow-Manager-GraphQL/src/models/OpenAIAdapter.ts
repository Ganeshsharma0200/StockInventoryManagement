import { BaseAIModel, AIModelConfig } from './BaseAIModel';
import OpenAI from 'openai';

export class OpenAIAdapter extends BaseAIModel {
  private client: OpenAI;

  constructor(config: AIModelConfig) {
    super(config);
    this.client = new OpenAI({ apiKey: config.apiKey });
  }

  async generateText(prompt: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: this.config.modelName || 'gpt-4',
      messages: [{ role: 'user', content: prompt }]
    });
    return response.choices[0].message.content || '';
  }

  async generateImage(prompt: string): Promise<Buffer> {
    const response = await this.client.images.generate({
      prompt,
      size: "1024x1024",
      n: 1,
    });
    return Buffer.from(response.data[0].url || '');
  }

  async generateVideo(prompt: string): Promise<Buffer> {
    throw new Error('Video generation not supported by OpenAI');
  }
}
