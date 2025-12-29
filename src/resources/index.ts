import { HttpClient } from '../http';
import { Project, Schedule, Workspace, Template, Tool } from '../types';

export class ProjectsResource {
  constructor(private http: HttpClient) {}

  async create(data: { name: string; description?: string }): Promise<Project> {
    return this.http.post('/v1/projects', data);
  }

  async list(): Promise<Project[]> {
    return this.http.get('/v1/projects');
  }

  async get(projectId: string): Promise<Project> {
    return this.http.get(`/v1/projects/${projectId}`);
  }

  async update(projectId: string, data: { name?: string; description?: string }): Promise<{ updated: boolean }> {
    return this.http.put(`/v1/projects/${projectId}`, data);
  }

  async delete(projectId: string): Promise<{ ok: boolean }> {
    return this.http.delete(`/v1/projects/${projectId}`);
  }
}

export class SchedulesResource {
  constructor(private http: HttpClient) {}

  async create(data: {
    agent_id: string;
    input?: Record<string, any>;
    cron?: string;
    interval_seconds?: number;
  }): Promise<{ schedule_id: string; cron?: string; interval_seconds?: number }> {
    return this.http.post('/v1/schedules', data);
  }

  async list(): Promise<{ schedules: Schedule[] }> {
    return this.http.get('/v1/schedules');
  }

  async get(scheduleId: string): Promise<Schedule> {
    return this.http.get(`/v1/schedules/${scheduleId}`);
  }

  async update(scheduleId: string, data: {
    input?: Record<string, any>;
    cron?: string;
    interval_seconds?: number;
    enabled?: boolean;
  }): Promise<{ updated: boolean }> {
    return this.http.put(`/v1/schedules/${scheduleId}`, data);
  }

  async delete(scheduleId: string): Promise<{ deleted: boolean }> {
    return this.http.delete(`/v1/schedules/${scheduleId}`);
  }

  async enable(scheduleId: string): Promise<{ updated: boolean }> {
    return this.update(scheduleId, { enabled: true });
  }

  async disable(scheduleId: string): Promise<{ updated: boolean }> {
    return this.update(scheduleId, { enabled: false });
  }
}

export class WorkspaceResource {
  constructor(private http: HttpClient) {}

  async get(): Promise<Workspace> {
    return this.http.get('/v1/workspace');
  }

  async updateSettings(data: {
    api_keys?: Record<string, any>;
  }): Promise<{ updated: boolean }> {
    return this.http.put('/v1/workspace/settings', data);
  }

  async regenerateApiKey(): Promise<{ api_key: string }> {
    return this.http.post('/v1/workspace/regenerate-key');
  }

  async delete(): Promise<{ message: string }> {
    return this.http.delete('/v1/workspace');
  }

  async cancelSubscription(): Promise<{ message: string }> {
    return this.http.post('/v1/subscription/cancel');
  }

  async createCheckoutSession(plan: string, successUrl?: string, cancelUrl?: string): Promise<{ url: string }> {
    return this.http.post('/v1/checkout', { 
      plan, 
      success_url: successUrl, 
      cancel_url: cancelUrl 
    });
  }

  async createBillingPortalSession(returnUrl?: string): Promise<{ url: string }> {
    return this.http.post('/v1/billing-portal', { return_url: returnUrl });
  }
}

export class TemplatesResource {
  constructor(private http: HttpClient) {}

  async list(): Promise<Template[]> {
    return this.http.get('/v1/templates');
  }

  async get(templateId: string): Promise<Template> {
    return this.http.get(`/v1/templates/${templateId}`);
  }
}

export class ToolsResource {
  constructor(private http: HttpClient) {}

  async list(): Promise<{ tools: Tool[] }> {
    return this.http.get('/v1/tools');
  }

  async getTriggers(): Promise<{ triggers: Tool[] }> {
    return this.http.get('/v1/triggers');
  }
}
