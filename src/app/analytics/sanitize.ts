import { APPS } from '../apps.config';

/** Query parameters that are safe to keep: campaign tags only. Everything else is dropped. */
const CAMPAIGN_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
]);

/**
 * Removes the fragment and every query parameter except campaign tags. The sign-in callback loses
 * its whole query: it carries the OIDC authorization code and state.
 */
export function sanitizeUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return value;
  }
  if (url.pathname.startsWith('/auth/callback')) {
    url.search = '';
  } else {
    for (const key of [...url.searchParams.keys()]) {
      if (!CAMPAIGN_PARAMS.has(key)) url.searchParams.delete(key);
    }
  }
  url.hash = '';
  return url.toString();
}

/** Applies {@link sanitizeUrl} to every URL anywhere inside an event. */
export function scrub(value: unknown): unknown {
  if (typeof value === 'string')
    return /^https?:\/\//i.test(value) ? sanitizeUrl(value) : value;
  if (Array.isArray(value)) return value.map(scrub);
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, scrub(v)]));
  }
  return value;
}

/** The app a path belongs to (`/mindful-tennis/support` -> `mindful-tennis`). */
export function appFromPath(path: unknown): string | undefined {
  if (typeof path !== 'string') return undefined;
  const first = path.split('/')[1];
  return APPS.some((a) => a.slug === first) ? first : undefined;
}

export interface OutgoingEvent {
  event: string;
  properties: Record<string, unknown>;
  $set?: Record<string, unknown>;
  $set_once?: Record<string, unknown>;
}

const IDEA_EVENTS = new Set(['form_started', 'form_submitted', 'form_failed', 'feedback_submitted']);

/** Last step before an event leaves the browser. */
export function prepareEvent<T extends OutgoingEvent>(
  event: T | null,
  randomId: () => string = () => crypto.randomUUID(),
): T | null {
  if (!event) return null;
  const properties = scrub(event.properties) as Record<string, unknown>;
  const app = appFromPath(properties['$pathname']);
  if (app && !properties['app']) properties['app'] = app;

  const out: T = { ...event, properties };
  if (event.$set) out.$set = scrub(event.$set) as Record<string, unknown>;
  if (event.$set_once) out.$set_once = scrub(event.$set_once) as Record<string, unknown>;

  // The idea box is sent without the account, so its events must not point at one either.
  if (IDEA_EVENTS.has(event.event) && properties['form'] === 'idea') {
    for (const key of ['$user_id', '$device_id', '$session_id', '$window_id']) {
      delete properties[key];
    }
    properties['distinct_id'] = randomId();
    properties['$process_person_profile'] = false;
    delete out.$set;
    delete out.$set_once;
  }
  return out;
}
