import request from 'supertest';
import { app } from '../server';
import { User, Workflow } from '../server/database';
import { createTestUser, generateAuthToken } from './helpers';

describe('Workflow API', () => {
    let authToken: string;
    let testUser: any;

    beforeAll(async () => {
        testUser = await createTestUser();
        authToken = generateAuthToken(testUser);
    });

    afterAll(async () => {
        await User.deleteMany({});
        await Workflow.deleteMany({});
    });

    describe('POST /api/workflow', () => {
        it('should create a new workflow', async () => {
            const response = await request(app)
                .post('/api/workflow')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    name: 'Test Workflow',
                    steps: [
                        {
                            modelId: 'openai',
                            operation: 'text',
                            prompt: 'Test prompt'
                        }
                    ]
                });

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('id');
        });
    });
});
