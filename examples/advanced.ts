import { SiloWorker } from 'siloworker-sdk';

async function advancedExample() {
  const client = new SiloWorker({
    apiKey: process.env.SILOWORKER_API_KEY!,
    debug: true,
    timeout: 60000
  });

  // Create a complex workflow with parallel execution
  const projects = await client.projects.list();
  const projectId = projects[0].project_id;

  const { agent_id } = await client.agents.create({
    project_id: projectId,
    name: 'User Onboarding Pipeline',
    nodes: [
      {
        id: 'fetch_user',
        type: 'http',
        config: {
          url: 'https://api.example.com/users/{{input.user_id}}',
          method: 'GET'
        }
      },
      {
        id: 'send_email',
        type: 'sendgrid',
        config: {
          to: '{{fetch_user.email}}',
          subject: 'Welcome {{fetch_user.name}}!',
          template_id: 'welcome_template'
        }
      },
      {
        id: 'send_sms',
        type: 'twilio',
        config: {
          to: '{{fetch_user.phone}}',
          body: 'Welcome to our platform, {{fetch_user.name}}!'
        }
      },
      {
        id: 'update_crm',
        type: 'http',
        config: {
          url: 'https://crm.example.com/contacts',
          method: 'POST',
          body: {
            email: '{{fetch_user.email}}',
            name: '{{fetch_user.name}}',
            status: 'onboarded'
          }
        }
      }
    ],
    connections: [
      { from: 'fetch_user', to: 'send_email' },
      { from: 'fetch_user', to: 'send_sms' },
      { from: 'fetch_user', to: 'update_crm' }
    ],
    retry_policy: {
      max_attempts: 3,
      backoff_strategy: 'exponential',
      initial_delay_ms: 1000
    }
  });

  console.log('✅ Created complex workflow:', agent_id);

  // Execute with progress tracking
  const result = await client.executeWorkflow(agent_id, {
    user_id: '12345'
  }, {
    wait: true,
    timeout: 120000,
    onProgress: (run) => {
      console.log(`📊 Status: ${run.status}`);
      if (run.results?.steps) {
        const completed = run.results.steps.filter(s => s.status === 'success').length;
        console.log(`   Completed steps: ${completed}/${run.results.steps.length}`);
      }
    }
  });

  console.log('✅ Onboarding pipeline completed!');
  console.log('📈 Results:', result.results);
}

advancedExample().catch(console.error);
