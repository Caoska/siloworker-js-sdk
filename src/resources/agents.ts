import { HttpClient } from '../http';
import { Agent, WorkflowNode, WorkflowConnection, Trigger, RetryPolicy } from '../types';

export class AgentsResource {
  constructor(private http: HttpClient) {}

  /**
   * Create a new agent
   */
  async create(data: {
    project_id: string;
    name: string;
    description?: string;
    nodes: WorkflowNode[];
    connections: WorkflowConnection[];
    trigger?: Trigger;
    retry_policy?: RetryPolicy;
    timeout_seconds?: number;
  }): Promise<{ agent_id: string; webhook_secret: string; warnings?: any[] }> {
    return this.http.post('/v1/agents', data);
  }

  /**
   * List all agents in workspace
   */
  async list(): Promise<Agent[]> {
    return this.http.get('/v1/agents');
  }

  /**
   * Get agent by ID
   */
  async get(agentId: string): Promise<Agent> {
    return this.http.get(`/v1/agents/${agentId}`);
  }

  /**
   * Update an existing agent
   */
  async update(agentId: string, data: {
    name?: string;
    description?: string;
    nodes?: WorkflowNode[];
    connections?: WorkflowConnection[];
    trigger?: Trigger;
    retry_policy?: RetryPolicy;
    timeout_seconds?: number;
  }): Promise<{ updated: boolean; warnings?: any[] }> {
    return this.http.put(`/v1/agents/${agentId}`, data);
  }

  /**
   * Delete an agent
   */
  async delete(agentId: string): Promise<{ ok: boolean }> {
    return this.http.delete(`/v1/agents/${agentId}`);
  }

  /**
   * Create agent from template
   */
  async createFromTemplate(templateId: string, data: {
    project_id: string;
    name: string;
    description?: string;
    parameters?: Record<string, any>;
  }): Promise<{ agent_id: string; webhook_secret: string }> {
    return this.http.post('/v1/agents', {
      ...data,
      template_id: templateId
    });
  }

  /**
   * Validate workflow structure
   */
  validateWorkflow(nodes: WorkflowNode[], connections: WorkflowConnection[]): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check for empty workflow
    if (nodes.length === 0) {
      errors.push('Workflow must have at least one node');
      return { valid: false, errors, warnings };
    }

    // Check for disconnected nodes
    if (nodes.length > 1) {
      const connectedNodes = new Set<string>();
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
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const hasCycle = (nodeId: string): boolean => {
      if (recursionStack.has(nodeId)) return true;
      if (visited.has(nodeId)) return false;

      visited.add(nodeId);
      recursionStack.add(nodeId);

      const outgoingConnections = connections.filter(c => c.from === nodeId);
      for (const conn of outgoingConnections) {
        if (hasCycle(conn.to)) return true;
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
