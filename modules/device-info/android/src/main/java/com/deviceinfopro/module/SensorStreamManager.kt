package com.deviceinfopro.module

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager

class SensorStreamManager(
  context: Context,
  private val onSensorReading: (Map<String, Any?>) -> Unit
) : SensorEventListener {

  private val sensorManager = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
  private var activeSensor: Sensor? = null

  fun start(sensorType: Int): Boolean {
    stop()
    val sensor = sensorManager.getDefaultSensor(sensorType) ?: return false
    activeSensor = sensor
    return sensorManager.registerListener(this, sensor, SensorManager.SENSOR_DELAY_UI)
  }

  fun stop() {
    if (activeSensor != null) {
      sensorManager.unregisterListener(this)
      activeSensor = null
    }
  }

  override fun onSensorChanged(event: SensorEvent) {
    onSensorReading(
      mapOf(
        "sensorType" to event.sensor.type,
        "sensorName" to event.sensor.name,
        "values" to event.values.map { it.toDouble() },
        "accuracy" to event.accuracy,
        "timestampNs" to event.timestamp
      )
    )
  }

  override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {
    // No-op
  }
}
