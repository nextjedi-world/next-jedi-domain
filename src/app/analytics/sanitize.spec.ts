import { OutgoingEvent, appFromPath, prepareEvent, sanitizeUrl, scrub } from './sanitize';

describe('sanitizeUrl', () => {
  it('drops the whole query on the sign-in callback', () => {
    expect(
      sanitizeUrl('https://nextjedi.com/auth/callback?code=abc&state=xyz&utm_source=x#frag'),
    ).toBe('https://nextjedi.com/auth/callback');
  });

  it('keeps campaign tags and drops everything else', () => {
    expect(
      sanitizeUrl(
        'https://nextjedi.com/ideas?utm_source=x&email=a%40b.com&utm_campaign=y&returnUrl=%2Faccount#t=1',
      ),
    ).toBe('https://nextjedi.com/ideas?utm_source=x&utm_campaign=y');
  });

  it('leaves text that is not a URL alone', () => {
    expect(sanitizeUrl('$direct')).toBe('$direct');
  });
});

describe('scrub', () => {
  it('cleans URLs at any depth', () => {
    expect(
      scrub({
        a: ['https://auth.nextjedi.com/x?code=1'],
        b: { c: 'https://nextjedi.com/?token=2' },
        n: 3,
      }),
    ).toEqual({
      a: ['https://auth.nextjedi.com/x'],
      b: { c: 'https://nextjedi.com/' },
      n: 3,
    });
  });
});

describe('scrub on ad ids and search words', () => {
  it('drops them, including session and first-visit copies, and keeps campaign tags', () => {
    expect(
      scrub({
        gclid: 'a',
        $session_entry_fbclid: 'b',
        $session_entry_ph_keyword: 'c',
        $set_once: { $initial_msclkid: 'd', $initial_utm_source: 'news' },
        ph_keyword: 'e',
        utm_source: 'news',
        token: 'phc_x',
        platform: 'ios',
      }),
    ).toEqual({
      $set_once: { $initial_utm_source: 'news' },
      utm_source: 'news',
      token: 'phc_x',
      platform: 'ios',
    });
  });
});

describe('appFromPath', () => {
  it('names the app a page belongs to', () => {
    expect(appFromPath('/mindful-tennis/support')).toBe('mindful-tennis');
    expect(appFromPath('/ideas/mindful-tennis')).toBeUndefined();
    expect(appFromPath('/')).toBeUndefined();
  });
});

describe('prepareEvent', () => {
  it('cleans properties, person properties and adds the app', () => {
    const out = prepareEvent<OutgoingEvent>({
      event: '$pageview',
      properties: {
        $current_url: 'https://nextjedi.com/mindful-tennis?x=1',
        $pathname: '/mindful-tennis',
      },
      $set_once: { $initial_current_url: 'https://nextjedi.com/auth/callback?code=secret' },
    });
    expect(out?.properties['$current_url']).toBe('https://nextjedi.com/mindful-tennis');
    expect(out?.properties['app']).toBe('mindful-tennis');
    expect(out?.$set_once?.['$initial_current_url']).toBe('https://nextjedi.com/auth/callback');
  });

  it('detaches idea box events from the visitor', () => {
    const out = prepareEvent(
      {
        event: 'form_submitted',
        properties: {
          form: 'idea',
          distinct_id: 'u1',
          $user_id: 'u1',
          $device_id: 'd',
          $session_id: 's',
        },
        $set: { plan: 'x' },
      },
      () => 'random',
    );
    expect(out?.properties).toEqual({
      form: 'idea',
      distinct_id: 'random',
      $process_person_profile: false,
    });
    expect(out?.$set).toBeUndefined();
  });

  it('keeps the account link on other forms', () => {
    const out = prepareEvent<OutgoingEvent>({
      event: 'form_submitted',
      properties: { form: 'support', distinct_id: 'u1' },
    });
    expect(out?.properties['distinct_id']).toBe('u1');
  });
});
