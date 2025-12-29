"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToolsResource = exports.TemplatesResource = exports.WorkspaceResource = exports.SchedulesResource = exports.ProjectsResource = void 0;
class ProjectsResource {
    constructor(http) {
        this.http = http;
    }
    async create(data) {
        return this.http.post('/v1/projects', data);
    }
    async list() {
        return this.http.get('/v1/projects');
    }
    async get(projectId) {
        return this.http.get(`/v1/projects/${projectId}`);
    }
    async update(projectId, data) {
        return this.http.put(`/v1/projects/${projectId}`, data);
    }
    async delete(projectId) {
        return this.http.delete(`/v1/projects/${projectId}`);
    }
}
exports.ProjectsResource = ProjectsResource;
class SchedulesResource {
    constructor(http) {
        this.http = http;
    }
    async create(data) {
        return this.http.post('/v1/schedules', data);
    }
    async list() {
        return this.http.get('/v1/schedules');
    }
    async get(scheduleId) {
        return this.http.get(`/v1/schedules/${scheduleId}`);
    }
    async update(scheduleId, data) {
        return this.http.put(`/v1/schedules/${scheduleId}`, data);
    }
    async delete(scheduleId) {
        return this.http.delete(`/v1/schedules/${scheduleId}`);
    }
    async enable(scheduleId) {
        return this.update(scheduleId, { enabled: true });
    }
    async disable(scheduleId) {
        return this.update(scheduleId, { enabled: false });
    }
}
exports.SchedulesResource = SchedulesResource;
class WorkspaceResource {
    constructor(http) {
        this.http = http;
    }
    async get() {
        return this.http.get('/v1/workspace');
    }
    async updateSettings(data) {
        return this.http.put('/v1/workspace/settings', data);
    }
    async regenerateApiKey() {
        return this.http.post('/v1/workspace/regenerate-key');
    }
    async delete() {
        return this.http.delete('/v1/workspace');
    }
    async cancelSubscription() {
        return this.http.post('/v1/subscription/cancel');
    }
    async createCheckoutSession(plan, successUrl, cancelUrl) {
        return this.http.post('/v1/checkout', {
            plan,
            success_url: successUrl,
            cancel_url: cancelUrl
        });
    }
    async createBillingPortalSession(returnUrl) {
        return this.http.post('/v1/billing-portal', { return_url: returnUrl });
    }
}
exports.WorkspaceResource = WorkspaceResource;
class TemplatesResource {
    constructor(http) {
        this.http = http;
    }
    async list() {
        return this.http.get('/v1/templates');
    }
    async get(templateId) {
        return this.http.get(`/v1/templates/${templateId}`);
    }
}
exports.TemplatesResource = TemplatesResource;
class ToolsResource {
    constructor(http) {
        this.http = http;
    }
    async list() {
        return this.http.get('/v1/tools');
    }
    async getTriggers() {
        return this.http.get('/v1/triggers');
    }
}
exports.ToolsResource = ToolsResource;
//# sourceMappingURL=index.js.map