import express from 'express';
import { SiloWorker, WebhookUtils } from 'siloworker-sdk';

const app = express();
const client = new SiloWorker(process.env.SILOWORKER_API_KEY!);

// Webhook handling
app.use('/webhooks/siloworker', express.raw({ type: 'application/json' }));
app.post('/webhooks/siloworker', WebhookUtils.createExpressMiddleware(
  process.env.WEBHOOK_SECRET!,
  {
    onEvent: async (event) => {
      console.log('🔔 Webhook received:', event.type);
      
      switch (event.type) {
        case 'run.completed':
          console.log('✅ Run completed:', event.data.run_id);
          // Send notification, update database, etc.
          break;
          
        case 'run.failed':
          console.log('❌ Run failed:', event.data.run_id);
          // Alert team, retry logic, etc.
          break;
          
        case 'step.completed':
          console.log('📝 Step completed:', event.data.step?.node_id);
          break;
      }
    }
  }
));

// API endpoints
app.post('/api/trigger-workflow', express.json(), async (req, res) => {
  try {
    const { agent_id, input } = req.body;
    
    const result = await client.runs.start(agent_id, input, {
      webhook: `${req.protocol}://${req.get('host')}/webhooks/siloworker`
    });
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/runs/:runId', async (req, res) => {
  try {
    const run = await client.runs.get(req.params.runId);
    res.json(run);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/runs/:runId/resume', async (req, res) => {
  try {
    const { from_step } = req.body;
    const result = await client.runs.resume(req.params.runId, from_step);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Batch operations
app.post('/api/batch/resume-failed', async (req, res) => {
  try {
    const batch = await client.batch();
    const result = await batch.resumeAllFailed(req.body.agent_id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => {
  console.log('🚀 Server running on port 3000');
});
