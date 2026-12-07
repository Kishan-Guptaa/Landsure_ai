import { execSync, spawn } from 'node:child_process';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runWithRetry(cmd, env, retries = 10, delayMs = 3000) {
  for (let i = 1; i <= retries; i++) {
    try {
      execSync(cmd, { stdio: 'inherit', env });
      return;
    } catch (err) {
      console.warn(`[startup] Command "${cmd}" failed (attempt ${i}/${retries}). Retrying in ${delayMs}ms...`);
      if (i === retries) throw err;
      await sleep(delayMs);
    }
  }
}

async function main() {
  const env = { ...process.env };

  console.log('[startup] Syncing Prisma schema & indexes to MongoDB...');
  await runWithRetry('npx prisma db push --skip-generate', env);

  console.log('[startup] Checking initial seed data...');
  await runWithRetry('npx tsx prisma/seed.ts', { ...env, SEED_IF_EMPTY: 'true' });

  console.log('[startup] Starting LandSure AI Next.js server on port 3000...');
  const server = spawn('npx', ['next', 'start', '-H', '0.0.0.0', '-p', '3000'], {
    stdio: 'inherit',
    env,
    shell: process.platform === 'win32',
  });

  const shutdown = (signal) => {
    server.kill(signal);
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  server.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error('[startup] Fatal error:', err);
  process.exit(1);
});
