import { HttpClient } from '../http';
import { Agent, WorkflowNode, WorkflowConnection, Trigger, RetryPolicy } from '../types';
export declare class AgentsResource {
    private http;
    constructor(http: HttpClient);
    /**
     * Create a new agent
     */
    create(data: {
        project_id: string;
        name: string;
        description?: string;
        nodes: WorkflowNode[];
        connections: WorkflowConnection[];
        trigger?: Trigger;
        retry_policy?: RetryPolicy;
        timeout_seconds?: number;
    }): Promise<{
        agent_id: string;
        webhook_secret: string;
        warnings?: any[];
    }>;
    /**
     * List all agents in workspace
     */
    list(): Promise<Agent[]>;
    /**
     * Get agent by ID
     */
    get(agentId: string): Promise<Agent>;
    /**
     * Update an existing agent
     */
    update(agentId: string, data: {
        name?: string;
        description?: string;
        nodes?: WorkflowNode[];
        connections?: WorkflowConnection[];
        trigger?: Trigger;
        retry_policy?: RetryPolicy;
        timeout_seconds?: number;
    }): Promise<{
        updated: boolean;
        warnings?: any[];
    }>;
    /**
     * Delete an agent
     */
    delete(agentId: string): Promise<{
        ok: boolean;
    }>;
    /**
     * Create agent from template
     */
    createFromTemplate(templateId: string, data: {
        project_id: string;
        name: string;
        description?: string;
        parameters?: Record<string, any>;
    }): Promise<{
        agent_id: string;
        webhook_secret: string;
    }>;
    /**
     * Validate workflow structure
     */
    validateWorkflow(nodes: WorkflowNode[], connections: WorkflowConnection[]): {
        valid: boolean;
        errors: string[];
        warnings: string[];
    };
}
//# sourceMappingURL=agents.d.ts.map