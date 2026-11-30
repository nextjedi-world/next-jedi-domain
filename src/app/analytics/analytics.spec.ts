import { TestBed } from '@angular/core/testing';
import {
  ANALYTICS_CONFIG,
  Analytics,
  AnalyticsConfig,
  POSTHOG_LOADER,
  PostHogClient,
  analyticsConfig,
  posthogOptions,
} from './analytics';

describe('analyticsConfig', () => {
  it('is on only on the live site with a key', () => {
    expect(analyticsConfig('phc_test', '', 'nextjedi.com')).toEqual({
      key: 'phc_test',
      host: 'https://eu.i.posthog.com',
    });
    expect(analyticsConfig('phc_test', '', 'www.nextjedi.com')).not.toBeNull();
    expect(analyticsConfig('phc_test', '', 'localhost')).toBeNull();
    expect(analyticsConfig('phc_test', '', 'nextjedi-git-x.vercel.app')).toBeNull();
    expect(analyticsConfig('', '', 'nextjedi.com')).toBeNull();
  });
});

describe('posthogOptions', () => {
  it('stores nothing, records nothing and loads no remote scripts', () => {
    expect(posthogOptions('https://eu.i.posthog.com')).toMatchObject({
      persistence: 'memory',
      autocapture: false,
      disable_session_recording: true,
      disable_external_dependency_loading: true,
      respect_dnt: true,
      person_profiles: 'identified_only',
    });
  });
});

describe('Analytics', () => {
  const client = () =>
    ({
      init: vi.fn(),
      register: vi.fn(),
      capture: vi.fn(),
      identify: vi.fn(),
      reset: vi.fn(),
    }) satisfies PostHogClient;

  function setup(config: AnalyticsConfig | null, load: () => Promise<PostHogClient>) {
    TestBed.configureTestingModule({
      providers: [
        { provide: ANALYTICS_CONFIG, useValue: config },
        { provide: POSTHOG_LOADER, useValue: load },
      ],
    });
    return TestBed.inject(Analytics);
  }

  const on = { key: 'phc_test', host: 'https://eu.i.posthog.com' };

  it('never loads the library when it is off', async () => {
    const load = vi.fn(async () => client());
    const analytics = setup(null, load);
    analytics.capture('signed_in');
    await analytics.start();
    await analytics.settled(10);
    expect(load).not.toHaveBeenCalled();
  });

  it('sends events made before loading, tagged with the product', async () => {
    const ph = client();
    const analytics = setup(on, async () => ph);
    analytics.capture('signed_in');
    await analytics.start();
    await analytics.start();
    expect(ph.init).toHaveBeenCalledTimes(1);
    expect(ph.register).toHaveBeenCalledWith({ product: 'next-jedi-domain', environment: 'prod' });
    expect(ph.capture).toHaveBeenCalledWith('signed_in', {}, undefined);
  });

  it('keeps the site working when the library fails to load', async () => {
    const analytics = setup(on, () => Promise.reject(new Error('blocked')));
    await expect(analytics.start()).resolves.toBeUndefined();
    expect(() => analytics.capture('signed_in')).not.toThrow();
  });

  it('tags events again after a reset', async () => {
    const ph = client();
    const analytics = setup(on, async () => ph);
    await analytics.start();
    analytics.reset();
    expect(ph.reset).toHaveBeenCalled();
    expect(ph.register).toHaveBeenCalledTimes(2);
  });
});
