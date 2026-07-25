import { PubSub } from 'graphql-subscriptions';
import { withFilter } from 'graphql-subscriptions';

export const pubsub = new PubSub();

export const subscriptionResolvers = {
    Subscription: {
        workflowUpdated: {
            subscribe: withFilter(
                () => pubsub.asyncIterator('WORKFLOW_UPDATED'),
                (payload, variables, context) => {
                    return payload.workflowUpdated.userId === context.userId;
                }
            )
        },
        modelStatusChanged: {
            subscribe: () => pubsub.asyncIterator('MODEL_STATUS_CHANGED')
        }
    }
};
