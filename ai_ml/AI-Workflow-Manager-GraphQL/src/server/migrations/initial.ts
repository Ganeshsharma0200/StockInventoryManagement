import mongoose from 'mongoose';
import { User, Workflow } from '../database';

export async function up() {
    // Create indexes
    await User.collection.createIndex({ username: 1 }, { unique: true });
    await Workflow.collection.createIndex({ creator: 1 });
    
    // Add default admin user
    await User.create({
        username: 'admin',
        password: '$2b$10$YOUR_HASHED_PASSWORD',
        profile: {
            name: 'Administrator',
            avatar: null
        }
    });
}

export async function down() {
    await User.collection.dropIndex('username_1');
    await Workflow.collection.dropIndex('creator_1');
    await User.deleteMany({});
}
