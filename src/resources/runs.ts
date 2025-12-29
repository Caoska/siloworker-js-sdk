import { HttpClient } from '../http';
import { Run } from '../types';

export class RunsResource {
  constructor(private http: HttpClient) {}

  /**
   * Start a new run
   */
  async start(agentId: string, input: Record<string, any> = {}, options?: {
    webhook?: string;
    trigger_type?: string;
    run_async?: boolean;
  }): Promise<{ run_id: string; status: string }> {
    return this.http.post('/v1/runs', {
      agent_id: agentId,
      input,
      ...options
    });
  }

  /**
   * Get run by ID
   */
  async get(runId: string): Promise<Run> {
    return this.http.get(`/v1/runs/${runId}`);
  }

  /**
   * List runs in workspace
   */
  async list(options?: {
    limit?: number;
    status?: string;
    agent_id?: string;
  }): Promise<Run[]> {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', options.limit.toString());
    if (options?.status) params.append('status', options.status);
    if (options?.agent_id) params.append('agent_id', options.agent_id);
    
    const query = params.toString();
    return this.http.get(`/v1/runs${query ? `?${query}` : ''}`);
  }

  /**
   * Resume a failed run
   */
  async resume(runId: string, fromStep?: string): Promise<{ 
    run_id: string; 
    message: string; 
    original_run_id: string 
  }> {
    const data = fromStep ? { from_step: fromStep } : {};
    return this.http.post(`/v1/runs/${runId}/resume`, data);
  }

  /**
   * Cancel a running run
   */
  async cancel(runId: string): Promise<{ cancelled: boolean }> {
    return this.http.post(`/v1/runs/${runId}/cancel`);
  }

  /**
   * Bulk resume failed runs
   */
  async bulkResume(options: {
    run_ids?: string[];
    agent_id?: string;
    status_filter?: string;
  }): Promise<{ 
    resumed_count: number; 
    resumed_runs: Array<{ new_run_id: string; original_run_id: string }> 
  }> {
    return this.http.post('/v1/runs/bulk-resume', options);
  }

  /**
   * Wait for run completion with polling
   */
  async waitForCompletion(runId: string, options?: {
    timeout?: number;
    pollInterval?: number;
    onProgress?: (run: Run) => void;
  }): Promise<Run> {
    const timeout = options?.timeout || 300000; // 5 minutes default
    const pollInterval = options?.pollInterval || 2000; // 2 seconds default
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const run = await this.get(runId);
      
      if (options?.onProgress) {
        options.onProgress(run);
      }

      if (run.status === 'completed' || run.status === 'failed' || run.status === 'cancelled') {
        return run;
      }

      await this.sleep(pollInterval);
    }

    throw new Error(`Run ${runId} did not complete within ${timeout}ms`);
  }

  /**
   * Get run logs/steps
   */
  async getLogs(runId: string): Promise<{
    steps: Array<{
      node_id: string;
      type: string;
      status: string;
      duration_ms: number;
      output?: any;
      error?: string;
      timestamp: string;
    }>;
  }> {
    const run = await this.get(runId);
    return {
      steps: run.results?.steps || []
    };
  }

  /**
   * Stream run progress (Server-Sent Events)
   */
  async *streamProgress(runId: string): AsyncGenerator<Run, void, unknown> {
    // Note: This would require EventSource in browser or similar in Node.js
    // For now, we'll implement polling-based streaming
    let lastStatus = '';
    
    while (true) {
      const run = await this.get(runId);
      
      if (run.status !== lastStatus) {
        lastStatus = run.status;
        yield run;
      }

      if (run.status === 'completed' || run.status === 'failed' || run.status === 'cancelled') {
        break;
      }

      await this.sleep(1000);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
