"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookUtils = exports.SiloWorker = void 0;
const http_1 = require("./http");
const agents_1 = require("./resources/agents");
const runs_1 = require("./resources/runs");
const index_1 = require("./resources/index");
class SiloWorker {
    constructor(config) {
        // Handle both string API key and config object
        const normalizedConfig = typeof config === 'string'
            ? { apiKey: config }
            : config;
        this.http = new http_1.HttpClient(normalizedConfig);
        // Initialize resources
        this.agents = new agents_1.AgentsResource(this.http);
        this.runs = new runs_1.RunsResource(this.http);
        this.projects = new index_1.ProjectsResource(this.http);
        this.schedules = new index_1.SchedulesResource(this.http);
        this.workspace = new index_1.WorkspaceResource(this.http);
        this.templates = new index_1.TemplatesResource(this.http);
        this.tools = new index_1.ToolsResource(this.http);
    }
    /**
     * Quick workflow execution - simplified API for common use cases
     */
    async executeWorkflow(agentId, input = {}, options) {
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
    async createAndExecute(projectId, workflowName, nodes, connections, input = {}, options) {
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
            resumeAllFailed: async (agentId) => {
                return this.runs.bulkResume({
                    agent_id: agentId,
                    status_filter: 'failed'
                });
            },
            cancelAllRunning: async (agentId) => {
                const runningRuns = await this.runs.list({
                    status: 'running',
                    agent_id: agentId
                });
                const results = await Promise.allSettled(runningRuns.map(run => this.runs.cancel(run.run_id)));
                return {
                    cancelled_count: results.filter(r => r.status === 'fulfilled').length,
                    failed_count: results.filter(r => r.status === 'rejected').length
                };
            },
            getRunsByStatus: async (status, agentId) => {
                return this.runs.list({ status, agent_id: agentId });
            }
        };
    }
    /**
     * Health check
     */
    async ping() {
        try {
            await this.workspace.get();
            return {
                status: 'ok',
                timestamp: new Date().toISOString()
            };
        }
        catch (error) {
            throw new Error(`SiloWorker API health check failed: ${error}`);
        }
    }
    /**
     * Get SDK version
     */
    static get version() {
        return '1.0.0';
    }
}
exports.SiloWorker = SiloWorker;
// Export everything
__exportStar(require("./types"), exports);
__exportStar(require("./webhooks"), exports);
var webhooks_1 = require("./webhooks");
Object.defineProperty(exports, "WebhookUtils", { enumerable: true, get: function () { return webhooks_1.WebhookUtils; } });
// Default export
exports.default = SiloWorker;
//# sourceMappingURL=index.js.map