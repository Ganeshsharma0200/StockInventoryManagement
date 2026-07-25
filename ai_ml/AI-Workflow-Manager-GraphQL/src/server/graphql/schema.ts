import { GraphQLSchema, GraphQLObjectType, GraphQLString, GraphQLList } from 'graphql';
import { WorkflowType } from './types';
import { workflowResolvers } from './resolvers';

export const schema = new GraphQLSchema({
    query: new GraphQLObjectType({
        name: 'Query',
        fields: {
            workflows: {
                type: new GraphQLList(WorkflowType),
                resolve: workflowResolvers.getWorkflows
            },
            workflow: {
                type: WorkflowType,
                args: { id: { type: GraphQLString } },
                resolve: workflowResolvers.getWorkflowById
            }
        }
    }),
    mutation: new GraphQLObjectType({
        name: 'Mutation',
        fields: {
            createWorkflow: {
                type: WorkflowType,
                args: {
                    name: { type: GraphQLString },
                    steps: { type: new GraphQLList(GraphQLString) }
                },
                resolve: workflowResolvers.createWorkflow
            }
        }
    })
});
