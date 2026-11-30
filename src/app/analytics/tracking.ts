import { DOCUMENT } from '@angular/common';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import {
  DestroyRef,
  EnvironmentProviders,
  effect,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { tap } from 'rxjs';
import { APPS } from '../apps.config';
import { AuthService } from '../core/auth/auth.service';
import { NJ_CONFIG, isPlatformApiUrl } from '../core/config';
import { Analytics } from './analytics';
import { appFromPath } from './sanitize';

export interface StoreClick {
  app?: string;
  platform: 'android' | 'ios';
  position: string;
}

/** Reads a click on a Google Play or App Store link; null for any other link. */
export function storeClick(link: HTMLAnchorElement, path: string): StoreClick | null {
  let host: string;
  try {
    host = new URL(link.href).hostname;
  } catch {
    return null;
  }
  const platform =
    host === 'play.google.com' ? 'android' : host === 'apps.apple.com' ? 'ios' : null;
  if (!platform) return null;
  const listed = APPS.find((a) => a[platform]?.storeUrl === link.getAttribute('href'));
  const app = listed?.slug ?? appFromPath(path);
  const position =
    link.closest('[data-track-position]')?.getAttribute('data-track-position') ?? 'other';
  return { ...(app ? { app } : {}), platform, position };
}

/** Listens for store link clicks and for the first thing typed into a tracked form. */
export function listen(doc: Document, analytics: Analytics): () => void {
  const onClick = (event: Event) => {
    // `auxclick` also fires for the right button; only the middle one opens the link.
    if (event.type === 'auxclick' && (event as MouseEvent).button !== 1) return;
    const link = (event.target as Element | null)?.closest?.('a[href]');
    if (!link) return;
    const click = storeClick(link as HTMLAnchorElement, doc.location?.pathname ?? '');
    if (click) analytics.capture('store_link_clicked', { ...click });
  };

  const started = new WeakSet<Element>();
  const onInput = (event: Event) => {
    const form = (event.target as Element | null)?.closest?.('form[data-track-form]');
    if (!form || started.has(form)) return;
    started.add(form);
    const app = form.getAttribute('data-track-app');
    analytics.capture('form_started', {
      form: form.getAttribute('data-track-form'),
      ...(app ? { app } : {}),
    });
  };

  doc.addEventListener('click', onClick, true);
  doc.addEventListener('auxclick', onClick, true);
  doc.addEventListener('input', onInput, true);
  return () => {
    doc.removeEventListener('click', onClick, true);
    doc.removeEventListener('auxclick', onClick, true);
    doc.removeEventListener('input', onInput, true);
  };
}

/** `/v1/catalog/abc` -> `/v1/catalog/:id`: no identifiers or query values. */
export function endpointOf(url: string, base: string): string {
  const path = url.slice(base.replace(/\/+$/, '').length).split('?')[0];
  return path.replace(/^(\/v1\/catalog)\/[^/]+$/, '$1/:id');
}

/** `api_error` when loading data from platform-api fails. Form posts report `form_failed`. */
export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const config = inject(NJ_CONFIG);
  if (req.method !== 'GET' || !isPlatformApiUrl(req.url, config)) return next(req);
  const analytics = inject(Analytics);
  return next(req).pipe(
    tap({
      error: (err: unknown) =>
        analytics.capture('api_error', {
          endpoint: endpointOf(req.url, config.platformApiUrl),
          status: err instanceof HttpErrorResponse ? err.status : 0,
        }),
    }),
  );
};

/** Starts analytics, ties it to the signed-in account and installs the page listeners. */
export function provideAnalytics(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      const analytics = inject(Analytics);
      if (!analytics.enabled) return;
      const auth = inject(AuthService);
      void analytics.start();
      inject(DestroyRef).onDestroy(listen(inject(DOCUMENT), analytics));

      let identified: string | null = null;
      effect(() => {
        const sub = auth.user()?.sub ?? null;
        const next = sub === 'unknown' ? null : sub;
        if (next === identified) return;
        if (identified) analytics.reset();
        if (next) analytics.identify(next);
        identified = next;
      });
    }),
  ]);
}
