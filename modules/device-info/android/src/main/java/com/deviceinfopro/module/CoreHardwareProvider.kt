package com.deviceinfopro.module

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.hardware.Sensor
import android.hardware.SensorManager
import android.hardware.display.DisplayManager
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.BatteryManager
import android.os.Build
import android.os.Environment
import android.os.StatFs
import android.os.SystemClock
import android.os.storage.StorageManager
import android.provider.Settings
import android.util.DisplayMetrics
import android.view.Display
import android.view.Surface
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.util.Locale
import kotlin.math.pow
import kotlin.math.sqrt
import kotlin.random.Random

object CoreHardwareProvider {

  fun getDeviceInfo(context: Context): Map<String, Any?> {
    val pm = context.packageManager
    val isTablet = (context.resources.configuration.screenLayout and
      android.content.res.Configuration.SCREENLAYOUT_SIZE_MASK) >=
      android.content.res.Configuration.SCREENLAYOUT_SIZE_LARGE

    val deviceName = try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N_MR1) {
        Settings.Global.getString(context.contentResolver, Settings.Global.DEVICE_NAME)
          ?: "${Build.MANUFACTURER} ${Build.MODEL}"
      } else {
        "${Build.MANUFACTURER} ${Build.MODEL}"
      }
    } catch (_: Exception) {
      "${Build.MANUFACTURER} ${Build.MODEL}"
    }

    val features = mutableListOf<String>()
    val featureChecks = listOf(
      PackageManager.FEATURE_CAMERA_ANY to "Camera",
      PackageManager.FEATURE_CAMERA_FLASH to "Flash",
      PackageManager.FEATURE_BLUETOOTH to "Bluetooth",
      PackageManager.FEATURE_BLUETOOTH_LE to "Bluetooth LE",
      PackageManager.FEATURE_WIFI to "Wi-Fi",
      PackageManager.FEATURE_NFC to "NFC",
      PackageManager.FEATURE_LOCATION_GPS to "GPS",
      PackageManager.FEATURE_FINGERPRINT to "Fingerprint",
      PackageManager.FEATURE_SENSOR_GYROSCOPE to "Gyroscope",
      PackageManager.FEATURE_SENSOR_COMPASS to "Compass",
      PackageManager.FEATURE_USB_HOST to "USB Host"
    )
    for ((feat, label) in featureChecks) {
      if (pm.hasSystemFeature(feat)) {
        features.add(label)
      }
    }

    return mapOf(
      "deviceName" to deviceName,
      "manufacturer" to Build.MANUFACTURER,
      "brand" to Build.BRAND,
      "model" to Build.MODEL,
      "device" to Build.DEVICE,
      "product" to Build.PRODUCT,
      "hardware" to Build.HARDWARE,
      "board" to Build.BOARD,
      "bootloader" to Build.BOOTLOADER,
      "fingerprint" to Build.FINGERPRINT,
      "supportedAbis" to Build.SUPPORTED_ABIS.toList(),
      "cpuArchitecture" to (System.getProperty("os.arch") ?: Build.SUPPORTED_ABIS.firstOrNull() ?: "Unknown"),
      "deviceType" to if (isTablet) "Tablet" else "Phone",
      "hardwareFeatures" to features
    )
  }

  fun getSystemInfo(): Map<String, Any?> {
    val kernelVersion = try {
      File("/proc/version").takeIf { it.canRead() }?.readText()?.trim()
    } catch (_: Exception) {
      null
    }

    val securityPatch = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
      Build.VERSION.SECURITY_PATCH
    } else {
      null
    }

    val locale = Locale.getDefault()
    val uptimeMs = SystemClock.elapsedRealtime()

    val allowedProps = mapOf(
      "os.name" to System.getProperty("os.name"),
      "os.version" to System.getProperty("os.version"),
      "os.arch" to System.getProperty("os.arch"),
      "java.vm.name" to System.getProperty("java.vm.name"),
      "java.vm.version" to System.getProperty("java.vm.version")
    )

    return mapOf(
      "androidVersion" to Build.VERSION.RELEASE,
      "apiLevel" to Build.VERSION.SDK_INT,
      "codename" to Build.VERSION.CODENAME,
      "securityPatch" to securityPatch,
      "buildNumber" to Build.DISPLAY,
      "buildId" to Build.ID,
      "buildType" to Build.TYPE,
      "buildTags" to Build.TAGS,
      "kernelInfo" to kernelVersion,
      "uptimeMs" to uptimeMs,
      "systemLanguage" to locale.displayLanguage,
      "locale" to locale.toLanguageTag(),
      "systemProperties" to allowedProps
    )
  }

  fun getCpuInfo(): Map<String, Any?> {
    val coreCount = Runtime.getRuntime().availableProcessors()
    var processorName: String? = null
    var hardwareName: String? = null
    val features = mutableSetOf<String>()

    try {
      val cpuInfoFile = File("/proc/cpuinfo")
      if (cpuInfoFile.canRead()) {
        cpuInfoFile.forEachLine { line ->
          val parts = line.split(":", limit = 2)
          if (parts.size == 2) {
            val k = parts[0].trim().lowercase(Locale.US)
            val v = parts[1].trim()
            if ((k == "model name" || k == "processor") && processorName == null && v.any { it.isLetter() }) {
              processorName = v
            }
            if (k == "hardware" && hardwareName == null) {
              hardwareName = v
            }
            if (k == "features" || k == "flags") {
              v.split(" ").filter { it.isNotBlank() }.forEach { features.add(it) }
            }
          }
        }
      }
    } catch (_: Exception) {
      // Restricted by SELinux on some devices
    }

    val coreFrequencies = mutableListOf<Map<String, Any?>>()
    for (i in 0 until coreCount) {
      val base = "/sys/devices/system/cpu/cpu$i/cpufreq"
      val curKHz = readLongFile("$base/scaling_cur_freq")
      val minKHz = readLongFile("$base/cpuinfo_min_freq")
      val maxKHz = readLongFile("$base/cpuinfo_max_freq")
      coreFrequencies.add(
        mapOf(
          "coreIndex" to i,
          "currentMHz" to curKHz?.let { it / 1000.0 },
          "minMHz" to minKHz?.let { it / 1000.0 },
          "maxMHz" to maxKHz?.let { it / 1000.0 }
        )
      )
    }

    val minMhzList = coreFrequencies.mapNotNull { it["minMHz"] as? Double }
    val maxMhzList = coreFrequencies.mapNotNull { it["maxMHz"] as? Double }

    return mapOf(
      "processorName" to (processorName ?: hardwareName ?: Build.HARDWARE),
      "architecture" to (System.getProperty("os.arch") ?: "Unknown"),
      "coreCount" to coreCount,
      "supportedAbis" to Build.SUPPORTED_ABIS.toList(),
      "minFrequencyMHz" to minMhzList.minOrNull(),
      "maxFrequencyMHz" to maxMhzList.maxOrNull(),
      "coreFrequencies" to coreFrequencies,
      "capabilities" to features.take(24),
      "perCoreUsageRestricted" to (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O),
      "perCoreUsageReason" to if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        "Restricted by Android 8+ (/proc/stat is blocked for user apps)"
      } else {
        null
      }
    )
  }

  fun getRamInfo(context: Context): Map<String, Any?> {
    val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
    val memInfo = ActivityManager.MemoryInfo()
    am.getMemoryInfo(memInfo)

    val totalBytes = memInfo.totalMem
    val availBytes = memInfo.availMem
    val usedBytes = (totalBytes - availBytes).coerceAtLeast(0L)
    val usagePct = if (totalBytes > 0) (usedBytes.toDouble() / totalBytes.toDouble()) * 100.0 else 0.0

    return mapOf(
      "totalBytes" to totalBytes,
      "usedBytes" to usedBytes,
      "availableBytes" to availBytes,
      "usagePercentage" to usagePct,
      "lowMemory" to memInfo.lowMemory,
      "thresholdBytes" to memInfo.threshold
    )
  }

  fun getStorageInfo(context: Context): Map<String, Any?> {
    val internalStat = StatFs(Environment.getDataDirectory().path)
    val totalBytes = internalStat.blockSizeLong * internalStat.blockCountLong
    val freeBytes = internalStat.blockSizeLong * internalStat.availableBlocksLong
    val usedBytes = (totalBytes - freeBytes).coerceAtLeast(0L)
    val usagePct = if (totalBytes > 0) (usedBytes.toDouble() / totalBytes.toDouble()) * 100.0 else 0.0

    val appDirBytes = try {
      calculateDirSize(context.filesDir) + calculateDirSize(context.cacheDir)
    } catch (_: Exception) {
      0L
    }

    val volumes = mutableListOf<Map<String, Any?>>()
    try {
      val sm = context.getSystemService(Context.STORAGE_SERVICE) as StorageManager
      for (vol in sm.storageVolumes) {
        val dir = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) vol.directory else null
        val volStat = dir?.let { StatFs(it.path) }
        volumes.add(
          mapOf(
            "description" to vol.getDescription(context),
            "isPrimary" to vol.isPrimary,
            "isRemovable" to vol.isRemovable,
            "state" to vol.state,
            "totalBytes" to volStat?.let { it.blockSizeLong * it.blockCountLong },
            "freeBytes" to volStat?.let { it.blockSizeLong * it.availableBlocksLong }
          )
        )
      }
    } catch (_: Exception) {
      // Ignore if volume enumeration fails
    }

    return mapOf(
      "totalBytes" to totalBytes,
      "usedBytes" to usedBytes,
      "freeBytes" to freeBytes,
      "usagePercentage" to usagePct,
      "appStorageBytes" to appDirBytes,
      "volumes" to volumes
    )
  }

  fun runSafeStorageBenchmark(context: Context): Map<String, Any?> {
    // Bounded 4 MB temporary test file in cacheDir; deleted immediately in finally.
    val testSizeBytes = 4 * 1024 * 1024
    val buffer = ByteArray(64 * 1024)
    Random.nextBytes(buffer)
    val tempFile = File(context.cacheDir, "dip_storage_bench_${System.currentTimeMillis()}.tmp")

    return try {
      val writeStartNs = System.nanoTime()
      FileOutputStream(tempFile).use { fos ->
        var written = 0
        while (written < testSizeBytes) {
          fos.write(buffer)
          written += buffer.size
        }
        fos.fd.sync()
      }
      val writeDurationSec = (System.nanoTime() - writeStartNs) / 1_000_000_000.0

      val readStartNs = System.nanoTime()
      FileInputStream(tempFile).use { fis ->
        while (fis.read(buffer) != -1) {
          // Reading sequentially
        }
      }
      val readDurationSec = (System.nanoTime() - readStartNs) / 1_000_000_000.0

      val sizeMb = testSizeBytes / (1024.0 * 1024.0)
      mapOf(
        "status" to "Available",
        "testSizeMb" to sizeMb,
        "writeSpeedMbPerSec" to if (writeDurationSec > 0) sizeMb / writeDurationSec else 0.0,
        "readSpeedMbPerSec" to if (readDurationSec > 0) sizeMb / readDurationSec else 0.0,
        "writeDurationMs" to (writeDurationSec * 1000.0),
        "readDurationMs" to (readDurationSec * 1000.0)
      )
    } catch (e: Exception) {
      mapOf(
        "status" to "NotAvailable",
        "error" to (e.message ?: "Storage benchmark failed")
      )
    } finally {
      if (tempFile.exists()) {
        tempFile.delete()
      }
    }
  }

  @Suppress("DEPRECATION")
  fun getDisplayInfo(context: Context): Map<String, Any?> {
    // DisplayManager works with any Context (the React context is not a visual Context).
    val dm = context.getSystemService(Context.DISPLAY_SERVICE) as DisplayManager
    val metrics = DisplayMetrics()
    val display: Display? = dm.getDisplay(Display.DEFAULT_DISPLAY)

    display?.getRealMetrics(metrics)
    val widthPx = metrics.widthPixels
    val heightPx = metrics.heightPixels
    val density = metrics.density
    val densityDpi = metrics.densityDpi

    val physicalInches = if (metrics.xdpi > 0 && metrics.ydpi > 0) {
      val wIn = widthPx / metrics.xdpi
      val hIn = heightPx / metrics.ydpi
      sqrt(wIn.toDouble().pow(2.0) + hIn.toDouble().pow(2.0))
    } else {
      null
    }

    val refreshRate = display?.refreshRate ?: 60f
    val rotationDeg = when (display?.rotation) {
      Surface.ROTATION_90 -> 90
      Surface.ROTATION_180 -> 180
      Surface.ROTATION_270 -> 270
      else -> 0
    }

    val isHdr = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      display?.isHdr ?: false
    } else {
      false
    }

    val isWideColorGamut = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      display?.isWideColorGamut ?: false
    } else {
      false
    }

    val modes = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && display != null) {
      display.supportedModes.map { mode ->
        mapOf(
          "modeId" to mode.modeId,
          "width" to mode.physicalWidth,
          "height" to mode.physicalHeight,
          "refreshRate" to mode.refreshRate
        )
      }
    } else {
      emptyList()
    }

    return mapOf(
      "widthPx" to widthPx,
      "heightPx" to heightPx,
      "resolution" to "$widthPx x $heightPx",
      "screenSizeInches" to physicalInches,
      "density" to density,
      "dpi" to densityDpi,
      "refreshRateHz" to refreshRate,
      "rotationDegrees" to rotationDeg,
      "hdrSupported" to isHdr,
      "wideColorGamutSupported" to isWideColorGamut,
      "supportedModes" to modes
    )
  }

  fun getDashboardSummary(context: Context): Map<String, Any?> {
    val device = getDeviceInfo(context)
    val system = getSystemInfo()
    val cpu = getCpuInfo()
    val ram = getRamInfo(context)
    val storage = getStorageInfo(context)
    val display = getDisplayInfo(context)
    val gpu = GpuInfoProvider.getGpuInfo(context)

    // Battery snapshot
    val batteryIntent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
    val level = batteryIntent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
    val scale = batteryIntent?.getIntExtra(BatteryManager.EXTRA_SCALE, 100) ?: 100
    val batteryPct = if (level >= 0 && scale > 0) (level * 100) / scale else null
    val statusInt = batteryIntent?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
    val isCharging = statusInt == BatteryManager.BATTERY_STATUS_CHARGING ||
      statusInt == BatteryManager.BATTERY_STATUS_FULL
    val tempTenths = batteryIntent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, Int.MIN_VALUE) ?: Int.MIN_VALUE
    val tempC = if (tempTenths != Int.MIN_VALUE) tempTenths / 10.0 else null
    val voltageMv = batteryIntent?.getIntExtra(BatteryManager.EXTRA_VOLTAGE, -1) ?: -1
    val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
    val currentUa = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CURRENT_NOW)
    val powerWatts = if (isCharging && voltageMv > 0 && currentUa != Int.MIN_VALUE && currentUa != 0) {
      val volts = if (voltageMv > 100_000) voltageMv / 1_000_000.0 else voltageMv / 1000.0
      val amps = kotlin.math.abs(currentUa) / 1_000_000.0
      volts * amps
    } else {
      null
    }

    // Sensors count
    val sm = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
    val sensorsCount = sm.getSensorList(Sensor.TYPE_ALL).size

    // Network status
    val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
    val activeNetwork = cm.activeNetwork
    val caps = activeNetwork?.let { cm.getNetworkCapabilities(it) }
    val networkStatus = when {
      caps == null -> "Disconnected"
      caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> "Wi-Fi"
      caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> "Mobile Data"
      caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> "Ethernet"
      else -> "Connected"
    }

    return mapOf(
      "deviceName" to device["deviceName"],
      "manufacturer" to device["manufacturer"],
      "model" to device["model"],
      "androidVersion" to system["androidVersion"],
      "apiLevel" to system["apiLevel"],
      "cpuName" to cpu["processorName"],
      "cpuCores" to cpu["coreCount"],
      "gpuRenderer" to gpu["renderer"],
      "ramTotalBytes" to ram["totalBytes"],
      "ramUsedBytes" to ram["usedBytes"],
      "ramUsagePct" to ram["usagePercentage"],
      "storageTotalBytes" to storage["totalBytes"],
      "storageUsedBytes" to storage["usedBytes"],
      "storageUsagePct" to storage["usagePercentage"],
      "batteryLevel" to batteryPct,
      "isCharging" to isCharging,
      "batteryTemperatureC" to tempC,
      "chargingPowerWatts" to powerWatts,
      "displayResolution" to display["resolution"],
      "refreshRateHz" to display["refreshRateHz"],
      "sensorsCount" to sensorsCount,
      "networkStatus" to networkStatus
    )
  }

  private fun readLongFile(path: String): Long? {
    return try {
      val f = File(path)
      if (f.canRead()) f.readText().trim().toLongOrNull() else null
    } catch (_: Exception) {
      null
    }
  }

  private fun calculateDirSize(dir: File): Long {
    if (!dir.exists()) return 0L
    if (dir.isFile) return dir.length()
    return dir.listFiles()?.sumOf { calculateDirSize(it) } ?: 0L
  }
}
