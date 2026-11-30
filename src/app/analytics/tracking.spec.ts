import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NJ_CONFIG } from '../core/config';
import { PlatformApi } from '../core/platform-api';
import { TEST_CONFIG } from '../core/testing';
import { Analytics } from './analytics';
import { apiErrorInterceptor, endpointOf, listen, storeClick } from './tracking';

const fakeAnalytics = () => ({ capture: vi.fn() });

function link(href: string, position?: string): HTMLAnchorElement {
  const wrap = document.createElement('div');
  if (position) wrap.setAttribute('data-track-position', position);
  const a = document.createElement('a');
  a.setAttribute('href', href);
  wrap.append(a);
  return a;
}

describe('storeClick', () => {
  it('names the app, platform and position', () => {
    const a = link('https://apps.apple.com/us/app/mindful-tennis/id6760928210', 'hero');
    expect(storeClick(a, '/')).toEqual({
      app: 'mindful-tennis',
      platform: 'ios',
      position: 'hero',
    });
  });

  it('falls back to the page for an unlisted link', () => {
    const a = link('https://play.google.com/store/apps/details?id=other');
    expect(storeClick(a, '/sudoku')).toEqual({
      app: 'sudoku',
      platform: 'android',
      position: 'other',
    });
  });

  it('ignores other links', () => {
    expect(storeClick(link('https://example.com/'), '/')).toBeNull();
  });
});

describe('listen', () => {
  let stop: () => void;
  afterEach(() => {
    stop();
    document.body.innerHTML = '';
  });

  it('reports a form once, when typing starts, without what was typed', () => {
    const analytics = fakeAnalytics();
    document.body.innerHTML =
      '<form data-track-form="support" data-track-app="sudoku"><input id="i"></form>';
    stop = listen(document, analytics as unknown as Analytics);
    const input = document.getElementById('i') as HTMLInputElement;
    input.value = 'asha@example.com';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(analytics.capture.mock.calls).toEqual([
      ['form_started', { form: 'support', app: 'sudoku' }],
    ]);
  });

  it('reports left and middle clicks on store links, not right clicks', () => {
    const analytics = fakeAnalytics();
    document.body.innerHTML = '<a id="a" href="https://play.google.com/store/x">Get</a>';
    stop = listen(document, analytics as unknown as Analytics);
    const a = document.getElementById('a') as HTMLElement;
    a.addEventListener('click', (e) => e.preventDefault());
    a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    a.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, button: 1 }));
    a.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, button: 2 }));
    expect(analytics.capture).toHaveBeenCalledTimes(2);
  });
});

describe('api and form events', () => {
  let analytics: ReturnType<typeof fakeAnalytics>;
  let http: HttpTestingController;

  beforeEach(() => {
    analytics = fakeAnalytics();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: NJ_CONFIG, useValue: TEST_CONFIG },
        { provide: Analytics, useValue: analytics },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  const fail = (status: number) =>
    http.expectOne(() => true).flush('no', { status, statusText: 'Error' });

  it('removes ids and queries from endpoint names', () => {
    expect(endpointOf('http://x/v1/catalog/abc?ws=1', 'http://x')).toBe('/v1/catalog/:id');
    expect(endpointOf('http://x/v1/me/submissions', 'http://x/')).toBe('/v1/me/submissions');
  });

  it('reports a failed load', () => {
    TestBed.inject(PlatformApi)
      .catalog()
      .subscribe({ error: () => undefined });
    fail(503);
    expect(analytics.capture).toHaveBeenCalledWith('api_error', {
      endpoint: '/v1/catalog',
      status: 503,
    });
  });

  it('ignores other origins', () => {
    TestBed.inject(HttpClient)
      .get('http://localhost:4000/x')
      .subscribe({ error: () => undefined });
    fail(500);
    expect(analytics.capture).not.toHaveBeenCalled();
  });

  it('reports a sent form without what was typed', () => {
    TestBed.inject(PlatformApi)
      .submit({ kind: 'support', product: 'sudoku', email: 'a@b.com', message: 'private text' })
      .subscribe();
    http.expectOne(() => true).flush({ id: '1', status: 'received' });
    expect(analytics.capture.mock.calls).toEqual([
      ['form_submitted', { form: 'support', app: 'sudoku' }],
    ]);
  });

  it('adds feedback_submitted for the idea box', () => {
    TestBed.inject(PlatformApi).submit({ kind: 'idea', message: 'an idea' }).subscribe();
    http.expectOne(() => true).flush({ id: '1', status: 'received' });
    expect(analytics.capture.mock.calls.map((c) => c[0])).toEqual([
      'form_submitted',
      'feedback_submitted',
    ]);
  });

  it('reports why a form failed, and posts are not api errors', () => {
    TestBed.inject(PlatformApi)
      .submit({ kind: 'waitlist', email: 'a@b.com' })
      .subscribe({ error: () => undefined });
    fail(429);
    expect(analytics.capture.mock.calls).toEqual([
      ['form_failed', { form: 'waitlist', reason: 'rate_limited', status: 429 }],
    ]);
  });
});
