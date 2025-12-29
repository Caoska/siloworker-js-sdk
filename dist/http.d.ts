import { SiloWorkerConfig } from './types';
export declare class HttpClient {
    private config;
    constructor(config: SiloWorkerConfig);
    request<T>(method: string, path: string, data?: any, options?: {
        timeout?: number;
        retries?: number;
    }): Promise<T>;
    private createErrorFromResponse;
    private sleep;
    get<T>(path: string, options?: {
        timeout?: number;
        retries?: number;
    }): Promise<T>;
    post<T>(path: string, data?: any, options?: {
        timeout?: number;
        retries?: number;
    }): Promise<T>;
    put<T>(path: string, data?: any, options?: {
        timeout?: number;
        retries?: number;
    }): Promise<T>;
    delete<T>(path: string, options?: {
        timeout?: number;
        retries?: number;
    }): Promise<T>;
}
//# sourceMappingURL=http.d.ts.map