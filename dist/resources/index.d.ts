import { HttpClient } from '../http';
import { Project, Schedule, Workspace, Template, Tool } from '../types';
export declare class ProjectsResource {
    private http;
    constructor(http: HttpClient);
    create(data: {
        name: string;
        description?: string;
    }): Promise<Project>;
    list(): Promise<Project[]>;
    get(projectId: string): Promise<Project>;
    update(projectId: string, data: {
        name?: string;
        description?: string;
    }): Promise<{
        updated: boolean;
    }>;
    delete(projectId: string): Promise<{
        ok: boolean;
    }>;
}
export declare class SchedulesResource {
    private http;
    constructor(http: HttpClient);
    create(data: {
        agent_id: string;
        input?: Record<string, any>;
        cron?: string;
        interval_seconds?: number;
    }): Promise<{
        schedule_id: string;
        cron?: string;
        interval_seconds?: number;
    }>;
    list(): Promise<{
        schedules: Schedule[];
    }>;
    get(scheduleId: string): Promise<Schedule>;
    update(scheduleId: string, data: {
        input?: Record<string, any>;
        cron?: string;
        interval_seconds?: number;
        enabled?: boolean;
    }): Promise<{
        updated: boolean;
    }>;
    delete(scheduleId: string): Promise<{
        deleted: boolean;
    }>;
    enable(scheduleId: string): Promise<{
        updated: boolean;
    }>;
    disable(scheduleId: string): Promise<{
        updated: boolean;
    }>;
}
export declare class WorkspaceResource {
    private http;
    constructor(http: HttpClient);
    get(): Promise<Workspace>;
    updateSettings(data: {
        api_keys?: Record<string, any>;
    }): Promise<{
        updated: boolean;
    }>;
    regenerateApiKey(): Promise<{
        api_key: string;
    }>;
    delete(): Promise<{
        message: string;
    }>;
    cancelSubscription(): Promise<{
        message: string;
    }>;
    createCheckoutSession(plan: string, successUrl?: string, cancelUrl?: string): Promise<{
        url: string;
    }>;
    createBillingPortalSession(returnUrl?: string): Promise<{
        url: string;
    }>;
}
export declare class TemplatesResource {
    private http;
    constructor(http: HttpClient);
    list(): Promise<Template[]>;
    get(templateId: string): Promise<Template>;
}
export declare class ToolsResource {
    private http;
    constructor(http: HttpClient);
    list(): Promise<{
        tools: Tool[];
    }>;
    getTriggers(): Promise<{
        triggers: Tool[];
    }>;
}
//# sourceMappingURL=index.d.ts.map