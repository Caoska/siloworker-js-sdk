import fetch from 'node-fetch';
import { 
  SiloWorkerConfig, 
  SiloWorkerError, 
  AuthenticationError, 
  RateLimitError,
  ValidationError 
} from './types';

export class HttpClient {
  private config: Required<SiloWorkerConfig>;

  constructor(config: SiloWorkerConfig) {
    this.config = {
      baseURL: 'https://api.siloworker.dev',
      timeout: 30000,
      retries: 3,
      debug: false,
      ...config
    };

    if (!this.config.apiKey) {
      throw new ValidationError('API key is required');
    }
  }

  async request<T>(
    method: string,
    path: string,
    data?: any,
    options: { timeout?: number; retries?: number } = {}
  ): Promise<T> {
    const url = `${this.config.baseURL}${path}`;
    const timeout = options.timeout || this.config.timeout;
    const maxRetries = options.retries !== undefined ? options.retries : this.config.retries;

    const requestOptions: any = {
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

    let lastError: Error;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        if (this.config.debug) {
          console.log(`[SiloWorker SDK] ${method} ${url}`, data ? { body: data } : '');
        }

        const response = await fetch(url, requestOptions);
        
        if (this.config.debug) {
          console.log(`[SiloWorker SDK] Response ${response.status}`);
        }

        // Handle different response types
        const contentType = response.headers.get('content-type');
        let responseData: any;

        if (contentType?.includes('application/json')) {
          responseData = await response.json();
        } else {
          responseData = await response.text();
        }

        if (!response.ok) {
          throw this.createErrorFromResponse(response.status, responseData);
        }

        return responseData as T;

      } catch (error) {
        lastError = error as Error;

        // Don't retry on client errors (4xx) except rate limits
        if (error instanceof SiloWorkerError && 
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

    throw lastError!;
  }

  private createErrorFromResponse(status: number, data: any): SiloWorkerError {
    const message = typeof data === 'object' && data.error ? data.error : 
                   typeof data === 'string' ? data : 
                   `HTTP ${status} error`;

    switch (status) {
      case 401:
        return new AuthenticationError(message);
      case 429:
        return new RateLimitError(message);
      case 400:
        return new ValidationError(message, data.details);
      default:
        return new SiloWorkerError(message, status);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Convenience methods
  async get<T>(path: string, options?: { timeout?: number; retries?: number }): Promise<T> {
    return this.request<T>('GET', path, undefined, options);
  }

  async post<T>(path: string, data?: any, options?: { timeout?: number; retries?: number }): Promise<T> {
    return this.request<T>('POST', path, data, options);
  }

  async put<T>(path: string, data?: any, options?: { timeout?: number; retries?: number }): Promise<T> {
    return this.request<T>('PUT', path, data, options);
  }

  async delete<T>(path: string, options?: { timeout?: number; retries?: number }): Promise<T> {
    return this.request<T>('DELETE', path, undefined, options);
  }
}
