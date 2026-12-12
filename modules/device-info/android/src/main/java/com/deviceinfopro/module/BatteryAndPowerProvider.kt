package com.deviceinfopro.module

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import kotlin.math.abs

object BatteryAndPowerProvider {

  fun getBatteryInfo(context: Context): Map<String, Any?> {
    val intent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
    val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager

    val level = intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
    val scale = intent?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
    val levelPct = if (level >= 0 && scale > 0) (level * 100) / scale else null

    val statusCode = intent?.getIntExtra(BatteryManager.EXTRA_STATUS, BatteryManager.BATTERY_STATUS_UNKNOWN)
      ?: BatteryManager.BATTERY_STATUS_UNKNOWN
    val statusStr = when (statusCode) {
      BatteryManager.BATTERY_STATUS_CHARGING -> "Charging"
      BatteryManager.BATTERY_STATUS_DISCHARGING -> "Discharging"
      BatteryManager.BATTERY_STATUS_FULL -> "Full"
      BatteryManager.BATTERY_STATUS_NOT_CHARGING -> "Not Charging"
      else -> "Unknown"
    }
    val isCharging = statusCode == BatteryManager.BATTERY_STATUS_CHARGING ||
      statusCode == BatteryManager.BATTERY_STATUS_FULL

    val pluggedCode = intent?.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) ?: 0
    val chargingSource = when (pluggedCode) {
      BatteryManager.BATTERY_PLUGGED_AC -> "AC Adapter"
      BatteryManager.BATTERY_PLUGGED_USB -> "USB"
      BatteryManager.BATTERY_PLUGGED_WIRELESS -> "Wireless"
      else -> if (isCharging) "Other" else "Battery"
    }

    val healthCode = intent?.getIntExtra(BatteryManager.EXTRA_HEALTH, BatteryManager.BATTERY_HEALTH_UNKNOWN)
      ?: BatteryManager.BATTERY_HEALTH_UNKNOWN
    val healthStr = when (healthCode) {
      BatteryManager.BATTERY_HEALTH_GOOD -> "Good"
      BatteryManager.BATTERY_HEALTH_OVERHEAT -> "Overheat"
      BatteryManager.BATTERY_HEALTH_DEAD -> "Dead"
      BatteryManager.BATTERY_HEALTH_OVER_VOLTAGE -> "Over Voltage"
      BatteryManager.BATTERY_HEALTH_COLD -> "Cold"
      else -> "Unknown"
    }

    val technology = intent?.getStringExtra(BatteryManager.EXTRA_TECHNOLOGY)
    val tempTenths = intent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, Int.MIN_VALUE) ?: Int.MIN_VALUE
    val temperatureC = if (tempTenths != Int.MIN_VALUE) tempTenths / 10.0 else null

    // EXTRA_VOLTAGE is typically in millivolts (e.g., 4200 mV). Some rare devices report volts (< 20) or µV (> 100,000).
    val rawVoltage = intent?.getIntExtra(BatteryManager.EXTRA_VOLTAGE, -1) ?: -1
    val voltageVolts = when {
      rawVoltage <= 0 -> null
      rawVoltage < 20 -> rawVoltage.toDouble()
      rawVoltage > 100_000 -> rawVoltage / 1_000_000.0
      else -> rawVoltage / 1000.0
    }

    // BATTERY_PROPERTY_CURRENT_NOW is documented in microamperes (µA).
    val rawCurrentUa = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW)
    val currentAmps: Double? = if (rawCurrentUa == Int.MIN_VALUE || rawCurrentUa == 0) {
      null
    } else {
      abs(rawCurrentUa) / 1_000_000.0
    }

    val rawPowerWatts: Double? = if (voltageVolts != null && currentAmps != null) {
      voltageVolts * currentAmps
    } else {
      null
    }

    // Strictly separate charging power from discharging consumption:
    // Never report discharge wattage as charging power.
    val chargingPowerWatts: Double? = if (isCharging) rawPowerWatts else null
    val dischargingPowerWatts: Double? = if (!isCharging) rawPowerWatts else null
    val powerFlowState = when {
      rawPowerWatts == null -> "Unsupported"
      isCharging -> "Charging"
      else -> "Discharging"
    }

    // Charge counter in microampere-hours (µAh) -> mAh
    val chargeCounterUah = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CHARGE_COUNTER)
    val remainingCapacityMah = if (chargeCounterUah != Int.MIN_VALUE && chargeCounterUah > 0) {
      chargeCounterUah / 1000.0
    } else {
      null
    }

    return mapOf(
      "levelPct" to levelPct,
      "status" to statusStr,
      "isCharging" to isCharging,
      "chargingSource" to chargingSource,
      "health" to healthStr,
      "technology" to technology,
      "temperatureC" to temperatureC,
      "voltageVolts" to voltageVolts,
      "currentAmps" to currentAmps,
      "powerWatts" to chargingPowerWatts,
      "chargingPowerWatts" to chargingPowerWatts,
      "dischargingPowerWatts" to dischargingPowerWatts,
      "powerFlowState" to powerFlowState,
      "remainingCapacityMah" to remainingCapacityMah,
      "measurementSupported" to (rawPowerWatts != null)
    )
  }
}
