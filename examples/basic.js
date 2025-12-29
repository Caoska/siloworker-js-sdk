const { SiloWorker } = require('../dist/index.js');

async function basicExample() {
  // Initialize client
  const client = new SiloWorker('your-api-key');

  try {
    // Create a simple workflow
    const projects = await client.projects.list();
    const projectId = projects[0].project_id;

    const { agent_id } = await client.agents.create({
      project_id: projectId,
      name: 'Welcome Email Workflow',
      nodes: [
        {
          id: 'email_step',
          type: 'sendgrid',
          config: {
            to: '{{input.email}}',
            subject: 'Welcome!',
            text: 'Thanks for signing up, {{input.name}}!'
          }
        }
      ],
      connections: []
    });

    console.log('✅ Created agent:', agent_id);

    // Execute the workflow
    const result = await client.executeWorkflow(agent_id, {
      email: 'user@example.com',
      name: 'John Doe'
    }, { wait: true });

    console.log('✅ Workflow completed:', result.status);
    console.log('📧 Email sent successfully!');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

basicExample();
