import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Analytics } from '../analytics/analytics';
import { NJ_CONFIG } from './config';
import { SKIP_AUTH } from './auth/skip-auth';
import { toSubmitFailure } from './submission';
import {
  CatalogProduct,
  CatalogResponse,
  EntitlementsResponse,
  MySubmissionsResponse,
  SubmissionRequest,
  SubmissionResponse,
} from './platform-api.models';

/** Typed client for platform-api. The Bearer token is added by authTokenInterceptor. */
@Injectable({ providedIn: 'root' })
export class PlatformApi {
  private http = inject(HttpClient);
  private config = inject(NJ_CONFIG);
  private analytics = inject(Analytics);

  private url(path: string): string {
    return this.config.platformApiUrl.replace(/\/+$/, '') + path;
  }

  private get ws(): HttpParams {
    return new HttpParams().set('ws', this.config.workspace);
  }

  catalog(): Observable<CatalogResponse> {
    return this.http.get<CatalogResponse>(this.url('/v1/catalog'), { params: this.ws });
  }

  product(id: string): Observable<CatalogProduct> {
    return this.http.get<CatalogProduct>(this.url(`/v1/catalog/${encodeURIComponent(id)}`), {
      params: this.ws,
    });
  }

  /** `anonymous` sends it without the sign-in token, so it is not linked to the account. */
  submit(
    body: SubmissionRequest,
    options: { anonymous?: boolean } = {},
  ): Observable<SubmissionResponse> {
    // Only the kind of form and the app are reported, never what was typed.
    const form = { form: body.kind, ...(body.product ? { app: body.product } : {}) };
    return this.http
      .post<SubmissionResponse>(
        this.url('/v1/submissions'),
        { ws: this.config.workspace, ...body },
        { context: new HttpContext().set(SKIP_AUTH, !!options.anonymous) },
      )
      .pipe(
        tap({
          next: () => {
            this.analytics.capture('form_submitted', form);
            if (body.kind === 'idea') this.analytics.capture('feedback_submitted', form);
          },
          error: (err: unknown) => {
            const failure = toSubmitFailure(err);
            const status =
              failure.kind === 'error' ? failure.status : failure.kind === 'validation' ? 400 : 429;
            this.analytics.capture('form_failed', { ...form, reason: failure.kind, status });
          },
        }),
      );
  }

  mySubmissions(): Observable<MySubmissionsResponse> {
    return this.http.get<MySubmissionsResponse>(this.url('/v1/me/submissions'));
  }

  myEntitlements(product: string): Observable<EntitlementsResponse> {
    return this.http.get<EntitlementsResponse>(this.url('/v1/me/entitlements'), {
      params: new HttpParams().set('product', product),
    });
  }
}
