import { WebhookEvent } from './types';
export declare class WebhookUtils {
    /**
     * Verify webhook signature
     */
    static verifySignature(payload: string | Buffer, signature: string, secret: string): boolean;
    /**
     * Parse webhook payload
     */
    static parseWebhook(payload: string): WebhookEvent;
    /**
     * Verify and parse webhook
     */
    static verifyAndParse(payload: string | Buffer, signature: string, secret: string): WebhookEvent;
    /**
     * Create Express middleware for webhook handling
     */
    static createExpressMiddleware(secret: string, options?: {
        path?: string;
        onEvent?: (event: WebhookEvent) => void | Promise<void>;
    }): (req: any, res: any, next: any) => Promise<any>;
    /**
     * Create Next.js API route handler
     */
    static createNextjsHandler(secret: string, options?: {
        onEvent?: (event: WebhookEvent) => void | Promise<void>;
    }): (req: any, res: any) => Promise<any>;
}
//# sourceMappingURL=webhooks.d.ts.map