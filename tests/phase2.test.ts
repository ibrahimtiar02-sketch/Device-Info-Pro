import { formatBytes, formatMhz, formatUptime } from '../src/utils/formatters';

describe('Phase 2 Formatters', () => {
  it('formats bytes accurately', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(1024)).toBe('1.00 KB');
    expect(formatBytes(1024 * 1024 * 1024)).toBe('1.00 GB');
    expect(formatBytes(null)).toBe('—');
  });

  it('formats uptime durations', () => {
    expect(formatUptime(65_000)).toBe('1m 5s');
    expect(formatUptime(3_661_000)).toBe('1h 1m 1s');
    expect(formatUptime(90_000_000)).toBe('1d 1h 0m');
  });

  it('formats CPU frequencies in MHz and GHz', () => {
    expect(formatMhz(850)).toBe('850 MHz');
    expect(formatMhz(2400)).toBe('2.40 GHz');
    expect(formatMhz(null)).toBe('—');
  });
});
