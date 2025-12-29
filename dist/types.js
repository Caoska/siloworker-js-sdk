"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimitError = exports.AuthenticationError = exports.ValidationError = exports.SiloWorkerError = exports.WorkflowConnection = exports.WorkflowNode = void 0;
// Runtime classes for user instantiation
class WorkflowNode {
    constructor(id, type, config, position) {
        this.id = id;
        this.type = type;
        this.config = config;
        this.position = position;
    }
}
exports.WorkflowNode = WorkflowNode;
class WorkflowConnection {
    constructor(from, to, condition) {
        this.from = from;
        this.to = to;
        this.condition = condition;
    }
}
exports.WorkflowConnection = WorkflowConnection;
// Error types
class SiloWorkerError extends Error {
    constructor(message, statusCode, code, details) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.name = 'SiloWorkerError';
    }
}
exports.SiloWorkerError = SiloWorkerError;
class ValidationError extends SiloWorkerError {
    constructor(message, details) {
        super(message, 400, 'VALIDATION_ERROR', details);
        this.name = 'ValidationError';
    }
}
exports.ValidationError = ValidationError;
class AuthenticationError extends SiloWorkerError {
    constructor(message = 'Invalid API key') {
        super(message, 401, 'AUTHENTICATION_ERROR');
        this.name = 'AuthenticationError';
    }
}
exports.AuthenticationError = AuthenticationError;
class RateLimitError extends SiloWorkerError {
    constructor(message = 'Rate limit exceeded') {
        super(message, 429, 'RATE_LIMIT_ERROR');
        this.name = 'RateLimitError';
    }
}
exports.RateLimitError = RateLimitError;
//# sourceMappingURL=types.js.map