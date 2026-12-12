import {
  computeChargingPowerWatts,
  computeDischargingPowerWatts,
} from '../src/utils/powerMath';

describe('Phase 3 Battery Power Calculation', () => {
  it('computes charging power when charging with millivolts and microamperes', () => {
    const watts = computeChargingPowerWatts(4200, 2_500_000, true); // 4.2V * 2.5A = 10.5W
    expect(watts).toBeCloseTo(10.5, 4);
  });

  it('converts microvolts and microamperes to watts accurately when charging', () => {
    const watts = computeChargingPowerWatts(4_200_000, 2_000_000, true); // 4.2V * 2.0A = 8.4W
    expect(watts).toBeCloseTo(8.4, 4);
  });

  it('never reports discharging consumption as charging power', () => {
    expect(computeChargingPowerWatts(4000, -1_500_000, false)).toBeNull();
    expect(computeDischargingPowerWatts(4000, -1_500_000, false)).toBeCloseTo(6.0, 4);
  });

  it('returns null for discharging power while charging', () => {
    expect(computeDischargingPowerWatts(4200, 2_000_000, true)).toBeNull();
  });

  it('returns null for zero current or missing measurements', () => {
    expect(computeChargingPowerWatts(null, 1_500_000, true)).toBeNull();
    expect(computeChargingPowerWatts(4200, null, true)).toBeNull();
    expect(computeChargingPowerWatts(4200, 0, true)).toBeNull();
    expect(computeChargingPowerWatts(0, 1_500_000, true)).toBeNull();
  });
});
