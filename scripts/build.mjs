// Production build. Bakes SENTRY_DSN / SENTRY_ENVIRONMENT (from the environment) into the bundle
// with `ng build --define`. Both default to '' in angular.json, so unset = Sentry stays off.
// POSTHOG_KEY / POSTHOG_HOST work the same way for analytics.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const dsn = process.env.SENTRY_DSN ?? '';
const environment =
  process.env.SENTRY_ENVIRONMENT || (process.env.VERCEL_ENV === 'production' ? 'prod' : 'dev');
// Analytics runs on the live site only: preview and local builds get no key.
const posthogKey = process.env.VERCEL_ENV === 'production' ? (process.env.POSTHOG_KEY ?? '') : '';
const posthogHost = process.env.POSTHOG_HOST ?? '';
const ngBin = fileURLToPath(new URL('../node_modules/@angular/cli/bin/ng.js', import.meta.url));
const args = [
  ngBin,
  'build',
  `--define=SENTRY_DSN=${JSON.stringify(dsn)}`,
  `--define=SENTRY_ENVIRONMENT=${JSON.stringify(environment)}`,
  `--define=POSTHOG_KEY=${JSON.stringify(posthogKey)}`,
  `--define=POSTHOG_HOST=${JSON.stringify(posthogHost)}`,
  ...process.argv.slice(2),
];
const res = spawnSync(process.execPath, args, { stdio: 'inherit' });
if (res.error) {
  console.error(res.error);
}
process.exit(res.status ?? 1);
