import { BaseAIModel } from '../models/BaseAIModel';

export interface WorkflowStep {
  id: string;
  modelId: string;
  operation: 'text' | 'image' | 'video';
  prompt: string;
  next?: string[];
}

export class WorkflowEngine {
  private models: Map<string, BaseAIModel> = new Map();

  registerModel(id: string, model: BaseAIModel) {
    this.models.set(id, model);
  }

  async executeWorkflow(steps: WorkflowStep[]): Promise<Map<string, any>> {
    const results = new Map<string, any>();
    
    for (const step of steps) {
      const model = this.models.get(step.modelId);
      if (!model) throw new Error(`Model ${step.modelId} not found`);

      switch (step.operation) {
        case 'text':
          results.set(step.id, await model.generateText(step.prompt));
          break;
        case 'image':
          results.set(step.id, await model.generateImage(step.prompt));
          break;
        case 'video':
          results.set(step.id, await model.generateVideo(step.prompt));
          break;
      }
    }

    return results;
  }
}
