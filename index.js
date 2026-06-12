const { spawn, execSync } = require('child_process');
const path = require('path');

console.log(`[Simplified Bootloader] Starting ECO System...`);

const services = [
  { 
    name: 'Auth Service', 
    command: 'bun', 
    args: ['run', 'apps/auth/src/index.ts'], 
    port: '3006'
  },
  { 
    name: 'Brain Service', 
    command: 'bun', 
    args: ['run', 'services/brain-api/index.ts'], 
    port: '4003'
  },
  { 
    name: 'Billing Service', 
    command: 'bun', 
    args: ['run', 'services/billing-service/src/index.ts'], 
    port: '5003'
  },
  { 
    name: 'Gateway', 
    command: 'bun', 
    args: ['services/gateway/index.js'], 
    port: '3000'
  },
];

async function startService(service) {
  console.log(`[${service.name}] Attempting to start on port ${service.port}...`);
  
  try {
    const child = spawn(service.command, service.args, {
      stdio: 'inherit',
      shell: true,
      env: {
        ...process.env,
        PORT: service.port
      }
    });

    child.on('error', (err) => {
      console.error(`[${service.name}] Process error:`, err);
    });

    child.on('exit', (code) => {
      console.error(`[${service.name}] Exited with code ${code}. Restarting in 5s...`);
      setTimeout(() => startService(service), 5000);
    });

    return child;
  } catch (error) {
    console.error(`[${service.name}] Failed to spawn process:`, error);
  }
}

(async () => {
  console.log(`[Bootloader] Initializing services...`);
  
  // Safeguard: Ensure we are using system environment variables and not a local .env file
  if (process.env.NODE_ENV === 'production' || process.env.RAILWAY_PROJECT_ID) {
    console.log('[CONFIG] Using system environment variables (Railway). Local .env files are ignored.');
  } else {
    console.log('[CONFIG] Using local environment configuration.');
  }

  console.log('[DATABASE] Syncing schema...');
  
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('[DATABASE] Error: DATABASE_URL environment variable is missing!');
    process.exit(1);
  }

  // Proactive sanity check for common typos like 'postgresq1'
  if (dbUrl.toLowerCase().includes('postgresq1')) {
    console.error('\\n' + '🚨'.repeat(10));
    console.error('🚨 CRITICAL CONFIGURATION ERROR DETECTED 🚨');
    console.error('='.repeat(50));
    console.error('The DATABASE_URL contains the common typo "postgresq1".');
    console.error('This WILL cause a P1000 connection failure.');
    console.error('\\nFIX:');
    console.error('1. Go to your Railway Dashboard.');
    console.error('2. Open the "Variables" tab.');
    console.error('3. Correct "postgresq1" to "mongodb" or "postgresql" in DATABASE_URL.');
    console.error('4. Redeploy.');
    console.error('='.repeat(50));
    console.error('🚨'.repeat(10) + '\\n');
    process.exit(1);
  }

  if (dbUrl.includes('://:')) {
    console.error('[DATABASE] Error: DATABASE_URL is malformed. The username is missing (e.g., "postgresql://:password"). Please check your environment variable configuration.');
    process.exit(1);
  }

  try {
    const urlObj = new URL(dbUrl);
    console.log(`[DATABASE] Connecting to DB at: ${urlObj.hostname}`);
  } catch (e) {
    console.log(`[DATABASE] Connecting to DB via raw URL: ${dbUrl}`);
  }

  try {
    // Use double quotes around the URL to prevent shell splitting
    execSync(`DATABASE_URL="${dbUrl}" bunx prisma db push --schema=packages/database/prisma/schema.prisma`, { 
      stdio: 'inherit', 
      shell: true 
    });
    console.log('[DATABASE] Schema sync complete!');
  } catch (dbError) {
    const errorString = dbError.toString();
    if (errorString.includes('P1000') || dbUrl.includes('postgresq1')) {
      console.error('\n' + '='.repeat(80));
      console.error('🚨 DATABASE CONNECTION ERROR (P1000) 🚨');
      console.error('='.repeat(80));
      console.error('\nCRITICAL: Your DATABASE_URL in the Railway Dashboard contains a typo!');
      console.error('\nExpected: mongodb://... or postgresql://...');
      console.error('Found:    ' + (dbUrl.includes('postgresq1') ? 'postgresq1://' : 'Invalid protocol'));
      console.error('\nFIX:');
      console.error('1. Go to your Railway Dashboard.');
      console.error('2. Open the "Variables" tab for your database/project.');
      console.error('3. Find the DATABASE_URL variable.');
      console.error('4. Correct "postgresq1" to "mongodb" or "postgresql".');
      console.error('5. Deploy again.');
      console.error('\n' + '='.repeat(80) + '\n');
    } else {
      console.error('[DATABASE] Schema sync failed:', dbError);
    }
    process.exit(1);
  }
  
  try {
    for (const service of services) {
      await startService(service);
    }
    console.log(`[Bootloader] All services dispatched. System is active.`);
  } catch (criticalError) {
    console.error(`[Bootloader] Critical failure during service dispatch:`, criticalError);
  }
})();

// Graceful shutdown
const shutdown = () => {
  console.log('\\n[Bootloader] Shutting down...');
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('uncaughtException', (err) => {
  console.error('[Bootloader] Uncaught Exception:', err);
});
