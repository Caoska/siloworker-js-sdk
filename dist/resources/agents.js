"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentsResource = void 0;
class AgentsResource {
    constructor(http) {
        this.http = http;
    }
    /**
     * Create a new agent
     */
    async create(data) {
        return this.http.post('/v1/agents', data);
    }
    /**
     * List all agents in workspace
     */
    async list() {
        return this.http.get('/v1/agents');
    }
    /**
     * Get agent by ID
     */
    async get(agentId) {
        return this.http.get(`/v1/agents/${agentId}`);
    }
    /**
     * Update an existing agent
     */
    async update(agentId, data) {
        return this.http.put(`/v1/agents/${agentId}`, data);
    }
    /**
     * Delete an agent
     */
    async delete(agentId) {
        return this.http.delete(`/v1/agents/${agentId}`);
    }
    /**
     * Create agent from template
     */
    async createFromTemplate(templateId, data) {
        return this.http.post('/v1/agents', {
            ...data,
            template_id: templateId
        });
    }
    /**
     * Validate workflow structure
     */
    validateWorkflow(nodes, connections) {
        const errors = [];
        const warnings = [];
        // Check for empty workflow
        if (nodes.length === 0) {
            errors.push('Workflow must have at least one node');
            return { valid: false, errors, warnings };
        }
        // Check for disconnected nodes
        if (nodes.length > 1) {
            const connectedNodes = new Set();
            connections.forEach(conn => {
                connectedNodes.add(conn.from);
                connectedNodes.add(conn.to);
            });
            const disconnectedNodes = nodes.filter(node => !connectedNodes.has(node.id));
            if (disconnectedNodes.length > 0) {
                warnings.push(`${disconnectedNodes.length} node(s) are not connected to the workflow`);
            }
        }
        // Check for circular dependencies
        const visited = new Set();
        const recursionStack = new Set();
        const hasCycle = (nodeId) => {
            if (recursionStack.has(nodeId))
                return true;
            if (visited.has(nodeId))
                return false;
            visited.add(nodeId);
            recursionStack.add(nodeId);
            const outgoingConnections = connections.filter(c => c.from === nodeId);
            for (const conn of outgoingConnections) {
                if (hasCycle(conn.to))
                    return true;
            }
            recursionStack.delete(nodeId);
            return false;
        };
        for (const node of nodes) {
            if (hasCycle(node.id)) {
                errors.push('Workflow contains circular dependencies');
                break;
            }
        }
        // Check for valid node types
        const validTypes = ['http', 'sendgrid', 'twilio', 'database', 'llm', 'conditional', 'transform', 'webhook', 'delay'];
        for (const node of nodes) {
            if (!validTypes.includes(node.type)) {
                warnings.push(`Unknown node type: ${node.type}`);
            }
        }
        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
}
exports.AgentsResource = AgentsResource;
//# sourceMappingURL=agents.js.map