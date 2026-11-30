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
 * Ad click identifiers and the search words PostHog reads from the page address or the referrer.
 * It sends them as their own properties, so cleaning URLs is not enough. The list follows
 * posthog-js; check it when upgrading the library.
 */
const BLOCKED_PROPERTIES = [
  '_kx', 'ad_source', 'bfcid', 'dclid', 'epik', 'fbclid', 'gad_source', 'gbraid', 'gclid',
  'gclsrc', 'igshid', 'irclid', 'li_fat_id', 'mc_cid', 'msclkid', 'oppref', 'ph_keyword', 'qclid',
  'rdt_cid', 'sccid', 'ScCid', 'SsCid', 'sscid', 'ttclid', 'twclid', 'wbraid',
];

/** Also matches the copies PostHog keeps for the session and the first visit. */
const BLOCKED_KEY = new RegExp(
  '^([$]session_entry_|[$]initial_)?(' + BLOCKED_PROPERTIES.join('|') + ')$',
);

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

/** Cleans every URL anywhere inside an event and drops blocked properties. */
export function scrub(value: unknown): unknown {
  if (typeof value === 'string')
    return /^https?:\/\//i.test(value) ? sanitizeUrl(value) : value;
  if (Array.isArray(value)) return value.map(scrub);
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([k]) => !BLOCKED_KEY.test(k))
        .map(([k, v]) => [k, scrub(v)]),
    );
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
