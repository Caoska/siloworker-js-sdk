"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RunsResource = void 0;
class RunsResource {
    constructor(http) {
        this.http = http;
    }
    /**
     * Start a new run
     */
    async start(agentId, input = {}, options) {
        return this.http.post('/v1/runs', {
            agent_id: agentId,
            input,
            ...options
        });
    }
    /**
     * Get run by ID
     */
    async get(runId) {
        return this.http.get(`/v1/runs/${runId}`);
    }
    /**
     * List runs in workspace
     */
    async list(options) {
        const params = new URLSearchParams();
        if (options?.limit)
            params.append('limit', options.limit.toString());
        if (options?.status)
            params.append('status', options.status);
        if (options?.agent_id)
            params.append('agent_id', options.agent_id);
        const query = params.toString();
        return this.http.get(`/v1/runs${query ? `?${query}` : ''}`);
    }
    /**
     * Resume a failed run
     */
    async resume(runId, fromStep) {
        const data = fromStep ? { from_step: fromStep } : {};
        return this.http.post(`/v1/runs/${runId}/resume`, data);
    }
    /**
     * Cancel a running run
     */
    async cancel(runId) {
        return this.http.post(`/v1/runs/${runId}/cancel`);
    }
    /**
     * Bulk resume failed runs
     */
    async bulkResume(options) {
        return this.http.post('/v1/runs/bulk-resume', options);
    }
    /**
     * Wait for run completion with polling
     */
    async waitForCompletion(runId, options) {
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
    async getLogs(runId) {
        const run = await this.get(runId);
        return {
            steps: run.results?.steps || []
        };
    }
    /**
     * Stream run progress (Server-Sent Events)
     */
    async *streamProgress(runId) {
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
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
exports.RunsResource = RunsResource;
//# sourceMappingURL=runs.js.map