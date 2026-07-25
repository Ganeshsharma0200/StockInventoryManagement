import mongoose from 'mongoose';

export async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost/ai-workflow');
        console.log('Database connected');
    } catch (error) {
        console.error('Database connection failed:', error);
        process.exit(1);
    }
}

// Define schemas
export const UserSchema = new mongoose.Schema({
    username: String,
    password: String,
    profile: {
        name: String,
        avatar: String
    },
    apiKeys: [{
        service: String,
        key: String
    }]
});

export const WorkflowSchema = new mongoose.Schema({
    name: String,
    steps: [{
        modelId: String,
        operation: String,
        prompt: String,
        comment: String
    }],
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    shared: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
});

export const User = mongoose.model('User', UserSchema);
export const Workflow = mongoose.model('Workflow', WorkflowSchema);
