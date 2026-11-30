import { Injectable, InjectionToken, inject } from '@angular/core';
import type { CaptureOptions, PostHogConfig, Properties } from 'posthog-js';
import { log, PRODUCT_ID } from '../observability/logger';
import { prepareEvent } from './sanitize';

/**
 * Build-time values, injected by scripts/build.mjs through `ng build --define`. They default to ''
 * in angular.json, and the script only passes the key to Vercel production builds.
 */
declare const POSTHOG_KEY: string;
declare const POSTHOG_HOST: string;

export const DEFAULT_POSTHOG_HOST = 'https://eu.i.posthog.com';
const LIVE_HOSTS = ['nextjedi.com', 'www.nextjedi.com'];

export interface AnalyticsConfig {
  key: string;
  host: string;
}

/** Analytics runs on the live site only, and only when a key was baked in. */
export function analyticsConfig(
  key: string,
  host: string,
  hostname: string | undefined,
): AnalyticsConfig | null {
  if (!key.trim() || !hostname || !LIVE_HOSTS.includes(hostname)) return null;
  return { key: key.trim(), host: host.trim() || DEFAULT_POSTHOG_HOST };
}

export const ANALYTICS_CONFIG = new InjectionToken<AnalyticsConfig | null>('ANALYTICS_CONFIG', {
  providedIn: 'root',
  factory: () =>
    analyticsConfig(
      typeof POSTHOG_KEY === 'string' ? POSTHOG_KEY : '',
      typeof POSTHOG_HOST === 'string' ? POSTHOG_HOST : '',
      globalThis.location?.hostname,
    ),
});

/** The part of posthog-js used here. */
export interface PostHogClient {
  init(key: string, config: Partial<PostHogConfig>): unknown;
  register(properties: Properties): void;
  capture(event: string, properties?: Properties, options?: CaptureOptions): unknown;
  identify(distinctId: string): void;
  reset(): void;
}

/** Loaded on demand, so posthog-js stays out of the initial bundle. */
export const POSTHOG_LOADER = new InjectionToken<() => Promise<PostHogClient>>('POSTHOG_LOADER', {
  providedIn: 'root',
  factory: () => async () => (await import('posthog-js')).default,
});

/** No cookies or browser storage, no recording, no automatic click capture, no remote scripts. */
export function posthogOptions(host: string): Partial<PostHogConfig> {
  return {
    api_host: host,
    ui_host: 'https://eu.posthog.com',
    persistence: 'memory',
    person_profiles: 'identified_only',
    respect_dnt: true,
    autocapture: false,
    rageclick: false,
    capture_pageview: 'history_change',
    capture_pageleave: true,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_heatmaps: false,
    capture_performance: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_product_tours: true,
    disable_conversations: true,
    disable_web_experiments: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    before_send: (event) => prepareEvent(event),
  };
}

/** Product analytics (PostHog). Every method is a no-op when analytics is off. */
@Injectable({ providedIn: 'root' })
export class Analytics {
  private config = inject(ANALYTICS_CONFIG);
  private load = inject(POSTHOG_LOADER);

  private client: PostHogClient | null = null;
  private queue: ((client: PostHogClient) => void)[] = [];
  private loading: Promise<void> | null = null;

  readonly enabled = this.config !== null;

  /** Loads and initialises posthog-js. Safe to call more than once; never rejects. */
  start(): Promise<void> {
    const config = this.config;
    if (!config) return Promise.resolve();
    this.loading ??= this.load()
      .then((client) => {
        client.init(config.key, posthogOptions(config.host));
        client.register({ product: PRODUCT_ID, environment: 'prod' });
        this.client = client;
        for (const run of this.queue.splice(0)) run(client);
      })
      .catch((err: unknown) => {
        // Analytics must never break the site.
        this.queue = [];
        log.warn('analytics failed to load', { error: String(err) });
      });
    return this.loading;
  }

  /** Resolves once loaded, or after `timeoutMs`. Use before leaving the page. */
  settled(timeoutMs: number): Promise<void> {
    if (!this.config) return Promise.resolve();
    return Promise.race([
      this.start(),
      new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  }

  capture(event: string, properties: Properties = {}, options?: CaptureOptions): void {
    this.run((client) => client.capture(event, properties, options));
  }

  /** Identity `sub` only: never a name or an email address. */
  identify(sub: string): void {
    this.run((client) => client.identify(sub));
  }

  reset(): void {
    this.run((client) => {
      client.reset();
      client.register({ product: PRODUCT_ID, environment: 'prod' });
    });
  }

  private run(action: (client: PostHogClient) => void): void {
    if (!this.config) return;
    if (this.client) action(this.client);
    else this.queue.push(action);
  }
}
