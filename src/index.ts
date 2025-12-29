import { HttpClient } from './http';
import { AgentsResource } from './resources/agents';
import { RunsResource } from './resources/runs';
import { 
  ProjectsResource, 
  SchedulesResource, 
  WorkspaceResource, 
  TemplatesResource, 
  ToolsResource 
} from './resources/index';
import { SiloWorkerConfig } from './types';

export class SiloWorker {
  private http: HttpClient;

  // Resource instances
  public agents: AgentsResource;
  public runs: RunsResource;
  public projects: ProjectsResource;
  public schedules: SchedulesResource;
  public workspace: WorkspaceResource;
  public templates: TemplatesResource;
  public tools: ToolsResource;

  constructor(config: string | SiloWorkerConfig) {
    // Handle both string API key and config object
    const normalizedConfig: SiloWorkerConfig = typeof config === 'string' 
      ? { apiKey: config }
      : config;

    this.http = new HttpClient(normalizedConfig);

    // Initialize resources
    this.agents = new AgentsResource(this.http);
    this.runs = new RunsResource(this.http);
    this.projects = new ProjectsResource(this.http);
    this.schedules = new SchedulesResource(this.http);
    this.workspace = new WorkspaceResource(this.http);
    this.templates = new TemplatesResource(this.http);
    this.tools = new ToolsResource(this.http);
  }

  /**
   * Quick workflow execution - simplified API for common use cases
   */
  async executeWorkflow(
    agentId: string, 
    input: Record<string, any> = {},
    options?: {
      wait?: boolean;
      timeout?: number;
      onProgress?: (run: any) => void;
    }
  ) {
    const { run_id } = await this.runs.start(agentId, input);

    if (options?.wait) {
      return this.runs.waitForCompletion(run_id, {
        timeout: options.timeout,
        onProgress: options.onProgress
      });
    }

    return { run_id, status: 'queued' };
  }

  /**
   * Create and execute workflow in one call
   */
  async createAndExecute(
    projectId: string,
    workflowName: string,
    nodes: any[],
    connections: any[],
    input: Record<string, any> = {},
    options?: { wait?: boolean; timeout?: number }
  ) {
    // Create agent
    const { agent_id } = await this.agents.create({
      project_id: projectId,
      name: workflowName,
      nodes,
      connections
    });

    // Execute workflow
    return this.executeWorkflow(agent_id, input, options);
  }

  /**
   * Batch operations helper
   */
  async batch() {
    return {
      resumeAllFailed: async (agentId?: string) => {
        return this.runs.bulkResume({ 
          agent_id: agentId,
          status_filter: 'failed' 
        });
      },

      cancelAllRunning: async (agentId?: string) => {
        const runningRuns = await this.runs.list({ 
          status: 'running',
          agent_id: agentId 
        });
        
        const results = await Promise.allSettled(
          runningRuns.map(run => this.runs.cancel(run.run_id))
        );

        return {
          cancelled_count: results.filter(r => r.status === 'fulfilled').length,
          failed_count: results.filter(r => r.status === 'rejected').length
        };
      },

      getRunsByStatus: async (status: string, agentId?: string) => {
        return this.runs.list({ status, agent_id: agentId });
      }
    };
  }

  /**
   * Health check
   */
  async ping(): Promise<{ status: string; timestamp: string }> {
    try {
      await this.workspace.get();
      return {
        status: 'ok',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(`SiloWorker API health check failed: ${error}`);
    }
  }

  /**
   * Get SDK version
   */
  static get version(): string {
    return '1.0.0';
  }
}

// Export everything
export * from './types';
export * from './webhooks';
export { WebhookUtils } from './webhooks';

// Default export
export default SiloWorker;
