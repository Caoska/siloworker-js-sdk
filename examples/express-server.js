#!/usr/bin/env node
/**
 * Express.js webhook server example for SiloWorker
 */

const express = require('express');
const { WebhookUtils } = require('../dist/index.js');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse raw body for webhook signature verification
app.use('/webhook', express.raw({ type: 'application/json' }));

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
const webhookHandler = WebhookUtils.createExpressHandler(
  'your-webhook-secret',
  handleWebhookEvent
);

// Routes
app.post('/webhook', webhookHandler);

app.get('/', (req, res) => {
  res.json({
    message: 'SiloWorker webhook server is running',
    endpoints: {
      webhook: '/webhook',
      health: '/'
    }
  });
});

app.listen(PORT, () => {
  console.log('🚀 Express webhook server started');
  console.log(`📡 Webhook endpoint: http://localhost:${PORT}/webhook`);
  console.log(`🔍 Health check: http://localhost:${PORT}/`);
});
