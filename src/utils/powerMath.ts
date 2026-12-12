/**
 * Normalizes Android BatteryManager voltage and current readings and computes
 * charging power in Watts (P = V * I).
 *
 * Strictly returns null for charging power when the device is not charging
 * or when voltage/current readings are missing or zero.
 */
export function computeChargingPowerWatts(
  rawVoltageMv: number | null | undefined,
  rawCurrentUa: number | null | undefined,
  isCharging: boolean
): number | null {
  if (!isCharging || !rawVoltageMv || rawVoltageMv <= 0 || !rawCurrentUa || rawCurrentUa === 0) {
    return null;
  }
  const volts = rawVoltageMv > 100_000 ? rawVoltageMv / 1_000_000 : rawVoltageMv / 1000;
  const amps = Math.abs(rawCurrentUa) / 1_000_000;
  return volts * amps;
}

export function computeDischargingPowerWatts(
  rawVoltageMv: number | null | undefined,
  rawCurrentUa: number | null | undefined,
  isCharging: boolean
): number | null {
  if (isCharging || !rawVoltageMv || rawVoltageMv <= 0 || !rawCurrentUa || rawCurrentUa === 0) {
    return null;
  }
  const volts = rawVoltageMv > 100_000 ? rawVoltageMv / 1_000_000 : rawVoltageMv / 1000;
  const amps = Math.abs(rawCurrentUa) / 1_000_000;
  return volts * amps;
}
