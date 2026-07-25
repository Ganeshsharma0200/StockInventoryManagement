import { BaseAIModel, AIModelConfig } from './BaseAIModel';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

export class GeminiAdapter extends BaseAIModel {
  private client: GoogleGenerativeAI;
  private model: GenerativeModel | null = null;
  private maxRetries = 3;

  constructor(config: AIModelConfig) {
    super(config);
    if (!config.apiKey) {
      throw new Error('Gemini API key is required');
    }
    this.client = new GoogleGenerativeAI(config.apiKey);
  }

  private async getModel(): Promise<GenerativeModel> {
    if (!this.model) {
      try {
        this.model = this.client.getGenerativeModel({ 
          model: this.config.modelName || 'gemini-pro'
        });
      } catch (error) {
        throw new Error(`Failed to initialize Gemini model: ${error.message}`);
      }
    }
    return this.model;
  }

  async generateText(prompt: string, retryCount = 0): Promise<string> {
    try {
      if (!prompt?.trim()) {
        throw new Error('Prompt is required');
      }

      const model = await this.getModel();
      const result = await model.generateContent(prompt);
      const response = await result.response;
      
      if (!response.text()) {
        throw new Error('Invalid response from Gemini');
      }

      return response.text();
    } catch (error) {
      if (retryCount < this.maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return this.generateText(prompt, retryCount + 1);
      }
      throw new Error(`Gemini text generation failed: ${error.message}`);
    }
  }

  async generateImage(prompt: string): Promise<Buffer> {
    throw new Error('Image generation not supported by Gemini');
  }

  async generateVideo(prompt: string): Promise<Buffer> {
    throw new Error('Video generation not supported by Gemini');
  }
}
