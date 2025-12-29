"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhookUtils = void 0;
const crypto_1 = __importDefault(require("crypto"));
class WebhookUtils {
    /**
     * Verify webhook signature
     */
    static verifySignature(payload, signature, secret) {
        const expectedSignature = crypto_1.default
            .createHmac('sha256', secret)
            .update(payload)
            .digest('hex');
        // Remove 'sha256=' prefix if present
        const cleanSignature = signature.replace(/^sha256=/, '');
        return crypto_1.default.timingSafeEqual(Buffer.from(expectedSignature, 'hex'), Buffer.from(cleanSignature, 'hex'));
    }
    /**
     * Parse webhook payload
     */
    static parseWebhook(payload) {
        try {
            return JSON.parse(payload);
        }
        catch (error) {
            throw new Error('Invalid webhook payload: not valid JSON');
        }
    }
    /**
     * Verify and parse webhook
     */
    static verifyAndParse(payload, signature, secret) {
        const payloadString = typeof payload === 'string' ? payload : payload.toString();
        if (!this.verifySignature(payloadString, signature, secret)) {
            throw new Error('Invalid webhook signature');
        }
        return this.parseWebhook(payloadString);
    }
    /**
     * Create Express middleware for webhook handling
     */
    static createExpressMiddleware(secret, options) {
        return async (req, res, next) => {
            if (options?.path && req.path !== options.path) {
                return next();
            }
            try {
                const signature = req.headers['x-siloworker-signature'] || req.headers['x-hub-signature-256'];
                if (!signature) {
                    return res.status(400).json({ error: 'Missing signature header' });
                }
                const payload = req.body;
                const event = this.verifyAndParse(payload, signature, secret);
                if (options?.onEvent) {
                    await options.onEvent(event);
                }
                // Attach parsed event to request
                req.siloworkerEvent = event;
                res.status(200).json({ received: true });
            }
            catch (error) {
                console.error('Webhook verification failed:', error);
                res.status(400).json({ error: 'Webhook verification failed' });
            }
        };
    }
    /**
     * Create Next.js API route handler
     */
    static createNextjsHandler(secret, options) {
        return async (req, res) => {
            if (req.method !== 'POST') {
                return res.status(405).json({ error: 'Method not allowed' });
            }
            try {
                const signature = req.headers['x-siloworker-signature'] || req.headers['x-hub-signature-256'];
                if (!signature) {
                    return res.status(400).json({ error: 'Missing signature header' });
                }
                const payload = JSON.stringify(req.body);
                const event = this.verifyAndParse(payload, signature, secret);
                if (options?.onEvent) {
                    await options.onEvent(event);
                }
                res.status(200).json({ received: true });
            }
            catch (error) {
                console.error('Webhook verification failed:', error);
                res.status(400).json({ error: 'Webhook verification failed' });
            }
        };
    }
}
exports.WebhookUtils = WebhookUtils;
//# sourceMappingURL=webhooks.js.map