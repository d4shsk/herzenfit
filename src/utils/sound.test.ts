import { afterEach, describe, expect, it, vi } from 'vitest';
import { playCue } from './sound';

describe('workout haptics', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('only vibrates when muted or in dorm mode, with a lighter countdown', () => {
    const vibrate = vi.fn();
    vi.stubGlobal('navigator', { vibrate });
    playCue('tick', false);
    expect(vibrate).not.toHaveBeenCalled();
    playCue('work-start', true);
    playCue('tick', true);
    playCue('rest-start', false, true);
    playCue('finish', true, true);
    expect(vibrate.mock.calls).toEqual([[40], [18], [40], [[55, 55, 55]]]);
  });

  it('tolerates unsupported and blocked vibration', () => {
    vi.stubGlobal('navigator', {});
    expect(() => playCue('work-start', true)).not.toThrow();
    vi.stubGlobal('navigator', { vibrate: () => { throw new Error('Blocked'); } });
    expect(() => playCue('tick', true)).not.toThrow();
  });
});
