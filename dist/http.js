"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpClient = void 0;
const node_fetch_1 = __importDefault(require("node-fetch"));
const types_1 = require("./types");
class HttpClient {
    constructor(config) {
        this.config = {
            baseURL: 'https://api.siloworker.dev',
            timeout: 30000,
            retries: 3,
            debug: false,
            ...config
        };
        if (!this.config.apiKey) {
            throw new types_1.ValidationError('API key is required');
        }
    }
    async request(method, path, data, options = {}) {
        const url = `${this.config.baseURL}${path}`;
        const timeout = options.timeout || this.config.timeout;
        const maxRetries = options.retries !== undefined ? options.retries : this.config.retries;
        const requestOptions = {
            method,
            headers: {
                'Authorization': `Bearer ${this.config.apiKey}`,
                'Content-Type': 'application/json',
                'User-Agent': 'siloworker-js-sdk/1.0.0'
            },
            timeout
        };
        if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            requestOptions.body = JSON.stringify(data);
        }
        let lastError;
        for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
                if (this.config.debug) {
                    console.log(`[SiloWorker SDK] ${method} ${url}`, data ? { body: data } : '');
                }
                const response = await (0, node_fetch_1.default)(url, requestOptions);
                if (this.config.debug) {
                    console.log(`[SiloWorker SDK] Response ${response.status}`);
                }
                // Handle different response types
                const contentType = response.headers.get('content-type');
                let responseData;
                if (contentType?.includes('application/json')) {
                    responseData = await response.json();
                }
                else {
                    responseData = await response.text();
                }
                if (!response.ok) {
                    throw this.createErrorFromResponse(response.status, responseData);
                }
                return responseData;
            }
            catch (error) {
                lastError = error;
                // Don't retry on client errors (4xx) except rate limits
                if (error instanceof types_1.SiloWorkerError &&
                    error.statusCode &&
                    error.statusCode >= 400 &&
                    error.statusCode < 500 &&
                    error.statusCode !== 429) {
                    throw error;
                }
                // Don't retry on the last attempt
                if (attempt === maxRetries) {
                    throw error;
                }
                // Exponential backoff
                const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
                await this.sleep(delay);
            }
        }
        throw lastError;
    }
    createErrorFromResponse(status, data) {
        const message = typeof data === 'object' && data.error ? data.error :
            typeof data === 'string' ? data :
                `HTTP ${status} error`;
        switch (status) {
            case 401:
                return new types_1.AuthenticationError(message);
            case 429:
                return new types_1.RateLimitError(message);
            case 400:
                return new types_1.ValidationError(message, data.details);
            default:
                return new types_1.SiloWorkerError(message, status);
        }
    }
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    // Convenience methods
    async get(path, options) {
        return this.request('GET', path, undefined, options);
    }
    async post(path, data, options) {
        return this.request('POST', path, data, options);
    }
    async put(path, data, options) {
        return this.request('PUT', path, data, options);
    }
    async delete(path, options) {
        return this.request('DELETE', path, undefined, options);
    }
}
exports.HttpClient = HttpClient;
//# sourceMappingURL=http.js.map