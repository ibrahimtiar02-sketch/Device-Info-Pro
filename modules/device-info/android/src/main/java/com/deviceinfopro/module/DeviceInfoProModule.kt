package com.deviceinfopro.module

import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DeviceInfoProModule : Module() {
  private val context
    get() = requireNotNull(appContext.reactContext) { "React context is not available" }

  private var sensorStreamManager: SensorStreamManager? = null

  override fun definition() = ModuleDefinition {
    Name("DeviceInfoPro")

    Events("onSensorReading")

    OnDestroy {
      sensorStreamManager?.stop()
      sensorStreamManager = null
    }

    Function("getModuleHealth") {
      mapOf(
        "status" to "Available",
        "apiLevel" to Build.VERSION.SDK_INT,
        "release" to Build.VERSION.RELEASE,
        "manufacturer" to Build.MANUFACTURER,
        "model" to Build.MODEL
      )
    }

    // Phase 2
    AsyncFunction("getDashboardSummary") { CoreHardwareProvider.getDashboardSummary(context) }
    AsyncFunction("getDeviceInfo") { CoreHardwareProvider.getDeviceInfo(context) }
    AsyncFunction("getSystemInfo") { CoreHardwareProvider.getSystemInfo() }
    AsyncFunction("getCpuInfo") { CoreHardwareProvider.getCpuInfo() }
    AsyncFunction("getGpuInfo") { GpuInfoProvider.getGpuInfo(context) }
    AsyncFunction("getRamInfo") { CoreHardwareProvider.getRamInfo(context) }
    AsyncFunction("getStorageInfo") { CoreHardwareProvider.getStorageInfo(context) }
    AsyncFunction("runSafeStorageBenchmark") { CoreHardwareProvider.runSafeStorageBenchmark(context) }
    AsyncFunction("getDisplayInfo") { CoreHardwareProvider.getDisplayInfo(context) }

    // Phase 3
    AsyncFunction("getBatteryInfo") { BatteryAndPowerProvider.getBatteryInfo(context) }
    AsyncFunction("getLocationInfo") { ConnectivityProvider.getLocationInfo(context) }
    AsyncFunction("getNetworkInfo") { ConnectivityProvider.getNetworkInfo(context) }
    AsyncFunction("getWirelessInfo") { ConnectivityProvider.getWirelessInfo(context) }
    AsyncFunction("getCameraInfo") { HardwareMediaProvider.getCameraInfo(context) }
    AsyncFunction("getSensorsList") { HardwareMediaProvider.getSensorsList(context) }
    AsyncFunction("getAudioInfo") { HardwareMediaProvider.getAudioInfo(context) }
    AsyncFunction("getSecurityInfo") { SecurityProvider.getSecurityInfo(context) }

    // Phase 4
    AsyncFunction("getInstalledApps") { AppsAndToolsProvider.getInstalledApps(context) }
    AsyncFunction("setFlashlight") { enabled: Boolean ->
      AppsAndToolsProvider.setFlashlight(context, enabled)
    }

    // Phase 5
    AsyncFunction("triggerVibration") { DiagnosticRunnerProvider.triggerVibration(context) }
    AsyncFunction("playSpeakerTestTone") { DiagnosticRunnerProvider.playSpeakerTestTone() }
    AsyncFunction("sampleMicrophoneLevel") { DiagnosticRunnerProvider.sampleMicrophoneLevel(context) }
    AsyncFunction("testCameraSession") { DiagnosticRunnerProvider.testCameraSession(context) }
    AsyncFunction("runCpuBenchmark") { DiagnosticRunnerProvider.runCpuBenchmark() }
    AsyncFunction("runHardwareAvailabilityAudit") {
      DiagnosticRunnerProvider.runHardwareAvailabilityAudit(context)
    }

    Function("startSensorStream") { sensorType: Int ->
      if (sensorStreamManager == null) {
        sensorStreamManager = SensorStreamManager(context) { reading ->
          sendEvent("onSensorReading", reading)
        }
      }
      sensorStreamManager?.start(sensorType) ?: false
    }

    Function("stopSensorStream") {
      sensorStreamManager?.stop()
    }
  }
}
