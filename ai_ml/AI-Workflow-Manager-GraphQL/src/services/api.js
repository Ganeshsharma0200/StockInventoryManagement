const API_BASE_URL = 'http://localhost:3000/api';

export const ApiService = {
    models: {
        list: () => fetch(`${API_BASE_URL}/models`).then(r => r.json()),
        register: (model) => fetch(`${API_BASE_URL}/models`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(model)
        }).then(r => r.json()),
        delete: (id) => fetch(`${API_BASE_URL}/models/${id}`, { method: 'DELETE' }),
    },

    agents: {
        list: () => fetch(`${API_BASE_URL}/agents`).then(r => r.json()),
        create: (agent) => fetch(`${API_BASE_URL}/agents`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(agent)
        }).then(r => r.json()),
        assign: (agentId, task) => fetch(`${API_BASE_URL}/agents/${agentId}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(task)
        }).then(r => r.json())
    },

    chat: {
        send: (message, context) => fetch(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, context })
        }).then(r => r.json())
    }
};
