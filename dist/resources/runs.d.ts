import { HttpClient } from '../http';
import { Run } from '../types';
export declare class RunsResource {
    private http;
    constructor(http: HttpClient);
    /**
     * Start a new run
     */
    start(agentId: string, input?: Record<string, any>, options?: {
        webhook?: string;
        trigger_type?: string;
        run_async?: boolean;
    }): Promise<{
        run_id: string;
        status: string;
    }>;
    /**
     * Get run by ID
     */
    get(runId: string): Promise<Run>;
    /**
     * List runs in workspace
     */
    list(options?: {
        limit?: number;
        status?: string;
        agent_id?: string;
    }): Promise<Run[]>;
    /**
     * Resume a failed run
     */
    resume(runId: string, fromStep?: string): Promise<{
        run_id: string;
        message: string;
        original_run_id: string;
    }>;
    /**
     * Cancel a running run
     */
    cancel(runId: string): Promise<{
        cancelled: boolean;
    }>;
    /**
     * Bulk resume failed runs
     */
    bulkResume(options: {
        run_ids?: string[];
        agent_id?: string;
        status_filter?: string;
    }): Promise<{
        resumed_count: number;
        resumed_runs: Array<{
            new_run_id: string;
            original_run_id: string;
        }>;
    }>;
    /**
     * Wait for run completion with polling
     */
    waitForCompletion(runId: string, options?: {
        timeout?: number;
        pollInterval?: number;
        onProgress?: (run: Run) => void;
    }): Promise<Run>;
    /**
     * Get run logs/steps
     */
    getLogs(runId: string): Promise<{
        steps: Array<{
            node_id: string;
            type: string;
            status: string;
            duration_ms: number;
            output?: any;
            error?: string;
            timestamp: string;
        }>;
    }>;
    /**
     * Stream run progress (Server-Sent Events)
     */
    streamProgress(runId: string): AsyncGenerator<Run, void, unknown>;
    private sleep;
}
//# sourceMappingURL=runs.d.ts.map