// Core types for SiloWorker API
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
  position?: { x: number; y: number };
}

export interface WorkflowConnection {
  from: string;
  to: string;
  condition?: string;
}

// Runtime classes for user instantiation
export class WorkflowNode {
  constructor(
    public id: string,
    public type: string,
    public config: Record<string, any>,
    public position?: { x: number; y: number }
  ) {}
}

export class WorkflowConnection {
  constructor(
    public from: string,
    public to: string,
    public condition?: string
  ) {}
}

export interface Trigger {
  type: 'manual' | 'webhook' | 'schedule' | 'email' | 'sms';
  config?: Record<string, any>;
  schedule?: string; // cron expression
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

// API Response types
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

// Error types
export class SiloWorkerError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'SiloWorkerError';
  }
}

export class ValidationError extends SiloWorkerError {
  constructor(message: string, details?: any) {
    super(message, 400, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends SiloWorkerError {
  constructor(message: string = 'Invalid API key') {
    super(message, 401, 'AUTHENTICATION_ERROR');
    this.name = 'AuthenticationError';
  }
}

export class RateLimitError extends SiloWorkerError {
  constructor(message: string = 'Rate limit exceeded') {
    super(message, 429, 'RATE_LIMIT_ERROR');
    this.name = 'RateLimitError';
  }
}

// Webhook types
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
