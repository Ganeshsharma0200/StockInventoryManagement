export interface AIModelConfig {
  apiKey: string;
  baseUrl?: string;
  modelName?: string;
}

export abstract class BaseAIModel {
  protected config: AIModelConfig;

  constructor(config: AIModelConfig) {
    this.config = config;
  }

  abstract generateText(prompt: string): Promise<string>;
  abstract generateImage(prompt: string): Promise<Buffer>;
  abstract generateVideo(prompt: string): Promise<Buffer>;
}
