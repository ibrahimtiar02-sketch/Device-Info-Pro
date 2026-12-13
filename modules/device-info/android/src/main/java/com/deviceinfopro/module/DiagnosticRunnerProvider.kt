package com.deviceinfopro.module

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraDevice
import android.hardware.camera2.CameraManager
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.AudioTrack
import android.media.MediaRecorder
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.content.ContextCompat
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import kotlin.math.PI
import kotlin.math.log10
import kotlin.math.sin
import kotlin.math.sqrt

object DiagnosticRunnerProvider {

  fun triggerVibration(context: Context): Map<String, Any?> {
    return try {
      val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val vm = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
        vm?.defaultVibrator
      } else {
        @Suppress("DEPRECATION")
        context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
      }

      if (vibrator == null || !vibrator.hasVibrator()) {
        return mapOf("supported" to false, "triggered" to false, "reason" to "No vibrator hardware")
      }

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        vibrator.vibrate(VibrationEffect.createOneShot(350, VibrationEffect.DEFAULT_AMPLITUDE))
      } else {
        @Suppress("DEPRECATION")
        vibrator.vibrate(350)
      }
      mapOf("supported" to true, "triggered" to true)
    } catch (e: Exception) {
      mapOf("supported" to false, "triggered" to false, "reason" to (e.message ?: "Vibration failed"))
    }
  }

  fun playSpeakerTestTone(): Map<String, Any?> {
    val sampleRate = 44100
    val durationSec = 1
    val numSamples = sampleRate * durationSec
    val buffer = ShortArray(numSamples)
    val freqHz = 523.25 // C5 tone

    for (i in 0 until numSamples) {
      val angle = 2.0 * PI * i * freqHz / sampleRate
      buffer[i] = (sin(angle) * Short.MAX_VALUE * 0.4).toInt().toShort()
    }

    return try {
      val audioTrack = AudioTrack.Builder()
        .setAudioAttributes(
          AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        )
        .setAudioFormat(
          AudioFormat.Builder()
            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
            .setSampleRate(sampleRate)
            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
            .build()
        )
        .setBufferSizeInBytes(buffer.size * 2)
        .setTransferMode(AudioTrack.MODE_STATIC)
        .build()

      audioTrack.write(buffer, 0, buffer.size)
      audioTrack.play()
      Thread.sleep(900)
      audioTrack.stop()
      audioTrack.release()
      mapOf("played" to true, "frequencyHz" to freqHz)
    } catch (e: Exception) {
      mapOf("played" to false, "error" to (e.message ?: "AudioTrack failed"))
    }
  }

  @SuppressLint("MissingPermission")
  fun sampleMicrophoneLevel(context: Context): Map<String, Any?> {
    val granted = ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
      PackageManager.PERMISSION_GRANTED
    if (!granted) {
      return mapOf("permissionGranted" to false, "peakDbfs" to null)
    }

    val sampleRate = 44100
    val minBuf = AudioRecord.getMinBufferSize(
      sampleRate,
      AudioFormat.CHANNEL_IN_MONO,
      AudioFormat.ENCODING_PCM_16BIT
    )
    if (minBuf <= 0) {
      return mapOf("permissionGranted" to true, "supported" to false, "error" to "Invalid audio buffer size")
    }

    val recorder = AudioRecord(
      MediaRecorder.AudioSource.MIC,
      sampleRate,
      AudioFormat.CHANNEL_IN_MONO,
      AudioFormat.ENCODING_PCM_16BIT,
      minBuf
    )

    return try {
      if (recorder.state != AudioRecord.STATE_INITIALIZED) {
        return mapOf("permissionGranted" to true, "supported" to false, "error" to "Microphone init failed")
      }
      val shortBuf = ShortArray(minBuf / 2)
      recorder.startRecording()
      var maxRms = 0.0
      repeat(5) {
        val read = recorder.read(shortBuf, 0, shortBuf.size)
        if (read > 0) {
          var sumSq = 0.0
          for (i in 0 until read) {
            sumSq += shortBuf[i] * shortBuf[i].toDouble()
          }
          val rms = sqrt(sumSq / read)
          if (rms > maxRms) maxRms = rms
        }
        Thread.sleep(100)
      }
      val dbfs = if (maxRms > 0) 20.0 * log10(maxRms / 32767.0) else -90.0
      mapOf("permissionGranted" to true, "supported" to true, "peakRms" to maxRms, "peakDbfs" to dbfs)
    } catch (e: Exception) {
      mapOf("permissionGranted" to true, "supported" to false, "error" to (e.message ?: "Mic read failed"))
    } finally {
      try {
        recorder.stop()
      } catch (_: Exception) {
      }
      recorder.release()
    }
  }

  @SuppressLint("MissingPermission")
  fun testCameraSession(context: Context): Map<String, Any?> {
    val granted = ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) ==
      PackageManager.PERMISSION_GRANTED
    if (!granted) {
      return mapOf("permissionGranted" to false, "opened" to false)
    }

    val cm = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
    val camId = cm.cameraIdList.firstOrNull()
      ?: return mapOf("permissionGranted" to true, "supported" to false, "opened" to false)

    val latch = CountDownLatch(1)
    var opened = false
    var errorCode: Int? = null
    var openedDevice: CameraDevice? = null

    return try {
      cm.openCamera(
        camId,
        object : CameraDevice.StateCallback() {
          override fun onOpened(camera: CameraDevice) {
            opened = true
            openedDevice = camera
            camera.close()
            latch.countDown()
          }

          override fun onDisconnected(camera: CameraDevice) {
            camera.close()
            latch.countDown()
          }

          override fun onError(camera: CameraDevice, error: Int) {
            errorCode = error
            camera.close()
            latch.countDown()
          }
        },
        Handler(Looper.getMainLooper())
      )
      latch.await(4, TimeUnit.SECONDS)
      openedDevice?.close()
      mapOf(
        "permissionGranted" to true,
        "supported" to true,
        "cameraId" to camId,
        "opened" to opened,
        "errorCode" to errorCode
      )
    } catch (e: Exception) {
      mapOf("permissionGranted" to true, "supported" to false, "opened" to false, "error" to e.message)
    }
  }

  fun runCpuBenchmark(): Map<String, Any?> {
    val startNs = System.nanoTime()
    var primeCount = 0
    for (n in 2..45_000) {
      var isPrime = true
      var d = 2
      while (d * d <= n) {
        if (n % d == 0) {
          isPrime = false
          break
        }
        d++
      }
      if (isPrime) primeCount++
    }
    val elapsedMs = (System.nanoTime() - startNs) / 1_000_000.0
    return mapOf(
      "primesFound" to primeCount,
      "durationMs" to elapsedMs
    )
  }

  fun runHardwareAvailabilityAudit(context: Context): Map<String, Any?> {
    val pm = context.packageManager
    val checks = mapOf(
      "camera" to pm.hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY),
      "flash" to pm.hasSystemFeature(PackageManager.FEATURE_CAMERA_FLASH),
      "bluetooth" to pm.hasSystemFeature(PackageManager.FEATURE_BLUETOOTH),
      "ble" to pm.hasSystemFeature(PackageManager.FEATURE_BLUETOOTH_LE),
      "wifi" to pm.hasSystemFeature(PackageManager.FEATURE_WIFI),
      "nfc" to pm.hasSystemFeature(PackageManager.FEATURE_NFC),
      "gps" to pm.hasSystemFeature(PackageManager.FEATURE_LOCATION_GPS),
      "gyroscope" to pm.hasSystemFeature(PackageManager.FEATURE_SENSOR_GYROSCOPE),
      "compass" to pm.hasSystemFeature(PackageManager.FEATURE_SENSOR_COMPASS),
      "accelerometer" to pm.hasSystemFeature(PackageManager.FEATURE_SENSOR_ACCELEROMETER),
      "proximity" to pm.hasSystemFeature(PackageManager.FEATURE_SENSOR_PROXIMITY),
      "usbHost" to pm.hasSystemFeature(PackageManager.FEATURE_USB_HOST),
      "vulkan" to (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N &&
        pm.hasSystemFeature(PackageManager.FEATURE_VULKAN_HARDWARE_LEVEL))
    )
    return mapOf(
      "supportedCount" to checks.values.count { it },
      "totalChecked" to checks.size,
      "features" to checks
    )
  }
}
