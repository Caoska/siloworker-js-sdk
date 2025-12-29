export interface SiloWorkerConfig {
    apiKey: string;
    baseURL?: string;
    timeout?: number;
    retries?: number;
    debug?: boolean;
}
export interface Agent {
    agent_id: string;
    project_id: string;
    name: string;
    description?: string;
    nodes: WorkflowNode[];
    connections: WorkflowConnection[];
    trigger?: Trigger;
    retry_policy?: RetryPolicy;
    timeout_seconds?: number;
    webhook_secret: string;
    created_at: string;
    updated_at?: string;
}
export interface WorkflowNode {
    id: string;
    type: string;
    config: Record<string, any>;
    position?: {
        x: number;
        y: number;
    };
}
export interface WorkflowConnection {
    from: string;
    to: string;
    condition?: string;
}
export declare class WorkflowNode {
    id: string;
    type: string;
    config: Record<string, any>;
    position?: {
        x: number;
        y: number;
    } | undefined;
    constructor(id: string, type: string, config: Record<string, any>, position?: {
        x: number;
        y: number;
    } | undefined);
}
export declare class WorkflowConnection {
    from: string;
    to: string;
    condition?: string | undefined;
    constructor(from: string, to: string, condition?: string | undefined);
}
export interface Trigger {
    type: 'manual' | 'webhook' | 'schedule' | 'email' | 'sms';
    config?: Record<string, any>;
    schedule?: string;
    input?: Record<string, any>;
}
export interface RetryPolicy {
    max_attempts?: number;
    backoff_strategy?: 'fixed' | 'exponential';
    initial_delay_ms?: number;
    max_delay_ms?: number;
}
export interface Run {
    run_id: string;
    agent_id: string;
    project_id: string;
    workspace_id: string;
    input: Record<string, any>;
    status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
    webhook?: string;
    trigger_type: string;
    created_at: string;
    started_at?: string;
    completed_at?: string;
    error?: string;
    results?: RunResults;
}
export interface RunResults {
    steps: StepResult[];
    duration_ms?: number;
    total_cost?: number;
}
export interface StepResult {
    node_id: string;
    type: string;
    config: Record<string, any>;
    status: 'success' | 'failed' | 'skipped';
    duration_ms: number;
    output?: any;
    error?: string;
    timestamp: string;
    usingPlatformCredentials?: boolean;
    resumed?: boolean;
}
export interface Project {
    project_id: string;
    workspace_id: string;
    name: string;
    description?: string;
    created_at: string;
}
export interface Schedule {
    schedule_id: string;
    agent_id: string;
    project_id: string;
    input: Record<string, any>;
    cron?: string;
    interval_seconds?: number;
    enabled: boolean;
    created_at: string;
    next_run?: string;
}
export interface Workspace {
    workspace_id: string;
    name: string;
    owner_email: string;
    api_key: string;
    plan: 'free' | 'pro' | 'enterprise';
    runs_this_month: number;
    created_at: string;
    api_keys?: Record<string, any>;
}
export interface Template {
    id: string;
    name: string;
    description?: string;
    category?: string;
    nodes: WorkflowNode[];
    connections: WorkflowConnection[];
    tags?: string[];
}
export interface Tool {
    type: string;
    name: string;
    description: string;
    config_schema?: Record<string, any>;
}
export interface ApiResponse<T> {
    data?: T;
    error?: string;
    message?: string;
}
export interface ListResponse<T> {
    items: T[];
    total?: number;
    page?: number;
    limit?: number;
    has_more?: boolean;
}
export declare class SiloWorkerError extends Error {
    statusCode?: number | undefined;
    code?: string | undefined;
    details?: any | undefined;
    constructor(message: string, statusCode?: number | undefined, code?: string | undefined, details?: any | undefined);
}
export declare class ValidationError extends SiloWorkerError {
    constructor(message: string, details?: any);
}
export declare class AuthenticationError extends SiloWorkerError {
    constructor(message?: string);
}
export declare class RateLimitError extends SiloWorkerError {
    constructor(message?: string);
}
export interface WebhookEvent {
    type: 'run.started' | 'run.completed' | 'run.failed' | 'step.completed' | 'step.failed';
    data: {
        run_id: string;
        agent_id: string;
        status?: string;
        step?: StepResult;
        timestamp: string;
    };
    webhook_id: string;
    signature: string;
}
//# sourceMappingURL=types.d.ts.map