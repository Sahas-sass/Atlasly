import { formatLastSynced } from '../time';

describe('formatLastSynced', () => {
  const now = 1_700_000_000_000;

  it('formats seconds, minutes, hours and days cleanly', () => {
    expect(formatLastSynced(now - 20_000, now)).toBe('just now');
    expect(formatLastSynced(now - 12 * 60_000, now)).toBe('12m ago');
    expect(formatLastSynced(now - 3 * 3_600_000, now)).toBe('3h ago');
    expect(formatLastSynced(now - 2 * 86_400_000, now)).toBe('2d ago');
  });
});
