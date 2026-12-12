package com.deviceinfopro.module

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorManager
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.os.Build

object HardwareMediaProvider {

  fun getCameraInfo(context: Context): Map<String, Any?> {
    val cm = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
    val cameras = mutableListOf<Map<String, Any?>>()
    var frontCount = 0
    var rearCount = 0

    try {
      for (id in cm.cameraIdList) {
        val chars = cm.getCameraCharacteristics(id)
        val facing = chars.get(CameraCharacteristics.LENS_FACING)
        val facingStr = when (facing) {
          CameraCharacteristics.LENS_FACING_FRONT -> {
            frontCount++
            "Front"
          }
          CameraCharacteristics.LENS_FACING_BACK -> {
            rearCount++
            "Rear"
          }
          else -> "External"
        }

        val hwLevel = when (chars.get(CameraCharacteristics.INFO_SUPPORTED_HARDWARE_LEVEL)) {
          CameraCharacteristics.INFO_SUPPORTED_HARDWARE_LEVEL_LEGACY -> "LEGACY"
          CameraCharacteristics.INFO_SUPPORTED_HARDWARE_LEVEL_LIMITED -> "LIMITED"
          CameraCharacteristics.INFO_SUPPORTED_HARDWARE_LEVEL_FULL -> "FULL"
          CameraCharacteristics.INFO_SUPPORTED_HARDWARE_LEVEL_3 -> "LEVEL_3"
          CameraCharacteristics.INFO_SUPPORTED_HARDWARE_LEVEL_EXTERNAL -> "EXTERNAL"
          else -> "UNKNOWN"
        }

        val flashAvailable = chars.get(CameraCharacteristics.FLASH_INFO_AVAILABLE) ?: false
        val fpsRanges = chars.get(CameraCharacteristics.CONTROL_AE_AVAILABLE_TARGET_FPS_RANGES)
          ?.map { "${it.lower}-${it.upper}" } ?: emptyList()

        val streamMap = chars.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP)
        val resolutions = streamMap?.getOutputSizes(android.graphics.ImageFormat.JPEG)
          ?.take(6)
          ?.map { "${it.width}x${it.height}" } ?: emptyList()

        val capabilities = chars.get(CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES)
          ?.map { cap ->
            when (cap) {
              CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES_RAW -> "RAW"
              CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES_MANUAL_SENSOR -> "MANUAL_SENSOR"
              CameraCharacteristics.REQUEST_AVAILABLE_CAPABILITIES_BURST_CAPTURE -> "BURST"
              else -> "CAP_$cap"
            }
          } ?: emptyList()

        cameras.add(
          mapOf(
            "id" to id,
            "facing" to facingStr,
            "hardwareLevel" to hwLevel,
            "flashSupported" to flashAvailable,
            "fpsRanges" to fpsRanges,
            "topResolutions" to resolutions,
            "capabilities" to capabilities
          )
        )
      }
    } catch (_: Exception) {
      // Camera access restricted
    }

    return mapOf(
      "totalCount" to cameras.size,
      "frontCount" to frontCount,
      "rearCount" to rearCount,
      "cameras" to cameras
    )
  }

  fun getSensorsList(context: Context): List<Map<String, Any?>> {
    val sm = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
    return sm.getSensorList(Sensor.TYPE_ALL).map { sensor ->
      val reportingMode = when (sensor.reportingMode) {
        Sensor.REPORTING_MODE_CONTINUOUS -> "Continuous"
        Sensor.REPORTING_MODE_ON_CHANGE -> "On Change"
        Sensor.REPORTING_MODE_ONE_SHOT -> "One Shot"
        Sensor.REPORTING_MODE_SPECIAL_TRIGGER -> "Special Trigger"
        else -> "Unknown"
      }
      mapOf(
        "name" to sensor.name,
        "type" to sensor.type,
        "stringType" to sensor.stringType,
        "vendor" to sensor.vendor,
        "version" to sensor.version,
        "resolution" to sensor.resolution.toDouble(),
        "powerMa" to sensor.power.toDouble(),
        "maxRange" to sensor.maximumRange.toDouble(),
        "reportingMode" to reportingMode
      )
    }
  }

  fun getAudioInfo(context: Context): Map<String, Any?> {
    val am = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    val inputDevices = am.getDevices(AudioManager.GET_DEVICES_INPUTS).map { mapAudioDevice(it) }
    val outputDevices = am.getDevices(AudioManager.GET_DEVICES_OUTPUTS).map { mapAudioDevice(it) }

    val microphones = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      try {
        am.microphones.map { mic ->
          mapOf(
            "id" to mic.id,
            "description" to mic.description,
            "address" to mic.address
          )
        }
      } catch (_: Exception) {
        emptyList()
      }
    } else {
      emptyList()
    }

    return mapOf(
      "inputDevices" to inputDevices,
      "outputDevices" to outputDevices,
      "microphones" to microphones,
      "isSpeakerphoneOn" to am.isSpeakerphoneOn,
      "isMicrophoneMute" to am.isMicrophoneMute
    )
  }

  private fun mapAudioDevice(dev: AudioDeviceInfo): Map<String, Any?> {
    return mapOf(
      "id" to dev.id,
      "productName" to dev.productName.toString(),
      "type" to audioTypeName(dev.type),
      "sampleRates" to dev.sampleRates.toList(),
      "channelCounts" to dev.channelCounts.toList()
    )
  }

  private fun audioTypeName(type: Int): String = when (type) {
    AudioDeviceInfo.TYPE_BUILTIN_EARPIECE -> "Built-in Earpiece"
    AudioDeviceInfo.TYPE_BUILTIN_SPEAKER -> "Built-in Speaker"
    AudioDeviceInfo.TYPE_BUILTIN_MIC -> "Built-in Mic"
    AudioDeviceInfo.TYPE_WIRED_HEADSET -> "Wired Headset"
    AudioDeviceInfo.TYPE_WIRED_HEADPHONES -> "Wired Headphones"
    AudioDeviceInfo.TYPE_BLUETOOTH_SCO -> "Bluetooth SCO"
    AudioDeviceInfo.TYPE_BLUETOOTH_A2DP -> "Bluetooth A2DP"
    AudioDeviceInfo.TYPE_USB_DEVICE -> "USB Audio"
    else -> "Audio Device ($type)"
  }
}
