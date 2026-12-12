package com.deviceinfopro.module

import android.content.Context
import android.content.pm.ApplicationInfo
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.os.Build
import java.io.File

object AppsAndToolsProvider {

  fun getInstalledApps(context: Context): Map<String, Any?> {
    val pm = context.packageManager
    val flags = PackageManager.GET_PERMISSIONS
    val packages: List<PackageInfo> = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      pm.getInstalledPackages(PackageManager.PackageInfoFlags.of(flags.toLong()))
    } else {
      @Suppress("DEPRECATION")
      pm.getInstalledPackages(flags)
    }

    val appsList = packages.mapNotNull { pkg ->
      val appInfo = pkg.applicationInfo ?: return@mapNotNull null
      val isSystem = (appInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0
      val label = pm.getApplicationLabel(appInfo).toString()
      val apkSizeBytes = try {
        appInfo.sourceDir?.let { File(it).takeIf { f -> f.exists() }?.length() }
      } catch (_: Exception) {
        null
      }
      val versionCode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        pkg.longVersionCode
      } else {
        @Suppress("DEPRECATION")
        pkg.versionCode.toLong()
      }
      val permissions = pkg.requestedPermissions?.toList() ?: emptyList()

      mapOf(
        "name" to label,
        "packageName" to pkg.packageName,
        "versionName" to (pkg.versionName ?: "—"),
        "versionCode" to versionCode,
        "isSystemApp" to isSystem,
        "firstInstallTime" to pkg.firstInstallTime,
        "lastUpdateTime" to pkg.lastUpdateTime,
        "apkSizeBytes" to apkSizeBytes,
        "permissionsCount" to permissions.size,
        "permissions" to permissions.take(25)
      )
    }.sortedBy { (it["name"] as String).lowercase() }

    return mapOf(
      "totalVisible" to appsList.size,
      "packageVisibilityNote" to if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        "Filtered by Android 11+ Package Visibility (<queries> launcher apps)"
      } else {
        null
      },
      "apps" to appsList
    )
  }

  fun setFlashlight(context: Context, enabled: Boolean): Map<String, Any?> {
    return try {
      val cm = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
      val torchCameraId = cm.cameraIdList.firstOrNull { id ->
        val chars = cm.getCameraCharacteristics(id)
        chars.get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
      }
      if (torchCameraId == null) {
        mapOf("supported" to false, "enabled" to false, "error" to "No flash hardware found")
      } else {
        cm.setTorchMode(torchCameraId, enabled)
        mapOf("supported" to true, "enabled" to enabled, "cameraId" to torchCameraId)
      }
    } catch (e: Exception) {
      mapOf("supported" to false, "enabled" to false, "error" to (e.message ?: "Torch unavailable"))
    }
  }
}
