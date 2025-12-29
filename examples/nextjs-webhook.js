/**
 * Next.js API route webhook handler for SiloWorker
 * 
 * Save this file as: pages/api/webhook.js or app/api/webhook/route.js
 */

const { WebhookUtils } = require('siloworker-sdk');

// Handle webhook events
function handleWebhookEvent(event) {
  console.log(`📨 Received ${event.type} event`);
  console.log(`   Run ID: ${event.data.run_id}`);
  console.log(`   Agent ID: ${event.data.agent_id}`);
  
  if (event.data.step) {
    console.log(`   Step: ${event.data.step.node_id} (${event.data.step.status})`);
  }
}

// Create webhook handler
const webhookHandler = WebhookUtils.createNextJSHandler(
  process.env.SILOWORKER_WEBHOOK_SECRET || 'your-webhook-secret',
  handleWebhookEvent
);

// Pages Router (pages/api/webhook.js)
export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  return webhookHandler(req, res);
}

// App Router (app/api/webhook/route.js)
export async function POST(request) {
  return webhookHandler(request);
}

// Export for both routing systems
module.exports = {
  default: handler,
  POST: async (request) => webhookHandler(request)
};
