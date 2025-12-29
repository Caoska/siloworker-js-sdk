// Simple demo showing SDK structure without HTTP calls
const { ValidationError, AuthenticationError } = require('../dist/types.js');

console.log('🚀 SiloWorker JavaScript SDK Demo\n');

// Test error classes
console.log('✅ Error Classes:');
try {
  throw new ValidationError('Test validation error', { field: 'name' });
} catch (error) {
  console.log(`   ValidationError: ${error.message} (${error.statusCode})`);
}

try {
  throw new AuthenticationError('Invalid API key');
} catch (error) {
  console.log(`   AuthenticationError: ${error.message} (${error.statusCode})`);
}

console.log('\n✅ SDK Features:');
console.log('   • Full TypeScript support');
console.log('   • Automatic retries with exponential backoff');
console.log('   • Webhook handling with signature verification');
console.log('   • Progress tracking and streaming');
console.log('   • Batch operations for bulk management');
console.log('   • Error handling with detailed error types');
console.log('   • Framework integrations (Express, Next.js)');

console.log('\n✅ Core Resources:');
console.log('   • Agents (Workflows) - Create and manage workflows');
console.log('   • Runs (Executions) - Start, monitor, and resume runs');
console.log('   • Projects - Organize workflows');
console.log('   • Schedules - Cron and interval scheduling');
console.log('   • Workspace - Account and settings management');
console.log('   • Templates - Pre-built workflow templates');
console.log('   • Tools - Available workflow tools and triggers');

console.log('\n🎯 Usage Example:');
console.log(`
import { SiloWorker } from 'siloworker-sdk';

const client = new SiloWorker('your-api-key');

// Create a workflow
const { agent_id } = await client.agents.create({
  project_id: 'prj_xxx',
  name: 'Welcome Email',
  nodes: [{
    id: 'email',
    type: 'sendgrid',
    config: {
      to: '{{input.email}}',
      subject: 'Welcome!',
      text: 'Thanks for signing up!'
    }
  }],
  connections: []
});

// Execute the workflow
const result = await client.executeWorkflow(agent_id, {
  email: 'user@example.com'
});

console.log('Workflow started:', result.run_id);
`);

console.log('📚 Ready for NPM publication!');
console.log('   npm publish siloworker-sdk');
