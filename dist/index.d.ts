import { AgentsResource } from './resources/agents';
import { RunsResource } from './resources/runs';
import { ProjectsResource, SchedulesResource, WorkspaceResource, TemplatesResource, ToolsResource } from './resources/index';
import { SiloWorkerConfig } from './types';
export declare class SiloWorker {
    private http;
    agents: AgentsResource;
    runs: RunsResource;
    projects: ProjectsResource;
    schedules: SchedulesResource;
    workspace: WorkspaceResource;
    templates: TemplatesResource;
    tools: ToolsResource;
    constructor(config: string | SiloWorkerConfig);
    /**
     * Quick workflow execution - simplified API for common use cases
     */
    executeWorkflow(agentId: string, input?: Record<string, any>, options?: {
        wait?: boolean;
        timeout?: number;
        onProgress?: (run: any) => void;
    }): Promise<import("./types").Run | {
        run_id: string;
        status: string;
    }>;
    /**
     * Create and execute workflow in one call
     */
    createAndExecute(projectId: string, workflowName: string, nodes: any[], connections: any[], input?: Record<string, any>, options?: {
        wait?: boolean;
        timeout?: number;
    }): Promise<import("./types").Run | {
        run_id: string;
        status: string;
    }>;
    /**
     * Batch operations helper
     */
    batch(): Promise<{
        resumeAllFailed: (agentId?: string) => Promise<{
            resumed_count: number;
            resumed_runs: Array<{
                new_run_id: string;
                original_run_id: string;
            }>;
        }>;
        cancelAllRunning: (agentId?: string) => Promise<{
            cancelled_count: number;
            failed_count: number;
        }>;
        getRunsByStatus: (status: string, agentId?: string) => Promise<import("./types").Run[]>;
    }>;
    /**
     * Health check
     */
    ping(): Promise<{
        status: string;
        timestamp: string;
    }>;
    /**
     * Get SDK version
     */
    static get version(): string;
}
export * from './types';
export * from './webhooks';
export { WebhookUtils } from './webhooks';
export default SiloWorker;
//# sourceMappingURL=index.d.ts.map