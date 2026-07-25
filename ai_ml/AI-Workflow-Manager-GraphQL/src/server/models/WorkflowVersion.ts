import mongoose from 'mongoose';

const WorkflowVersionSchema = new mongoose.Schema({
    workflowId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workflow' },
    version: Number,
    steps: [{
        modelId: String,
        operation: String,
        prompt: String,
        comment: String
    }],
    createdAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

export const WorkflowVersion = mongoose.model('WorkflowVersion', WorkflowVersionSchema);
