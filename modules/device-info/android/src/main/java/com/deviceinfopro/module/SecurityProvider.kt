package com.deviceinfopro.module

import android.Manifest
import android.app.KeyguardManager
import android.app.admin.DevicePolicyManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.content.ContextCompat

object SecurityProvider {

  fun getSecurityInfo(context: Context): Map<String, Any?> {
    val km = context.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
    val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager

    val isDeviceSecure = km.isDeviceSecure
    val isKeyguardLocked = km.isKeyguardLocked

    val encryptionStatus = when (dpm.storageEncryptionStatus) {
      DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE -> "Active"
      DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE_PER_USER -> "Active (Per User)"
      DevicePolicyManager.ENCRYPTION_STATUS_ACTIVE_DEFAULT_KEY -> "Active (Default Key)"
      DevicePolicyManager.ENCRYPTION_STATUS_INACTIVE -> "Inactive"
      DevicePolicyManager.ENCRYPTION_STATUS_UNSUPPORTED -> "Unsupported"
      else -> "Unknown"
    }

    val permissionsToCheck = listOf(
      "Location (Fine)" to Manifest.permission.ACCESS_FINE_LOCATION,
      "Camera" to Manifest.permission.CAMERA,
      "Microphone" to Manifest.permission.RECORD_AUDIO,
      "Bluetooth Connect" to if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        Manifest.permission.BLUETOOTH_CONNECT
      } else {
        Manifest.permission.BLUETOOTH
      }
    )

    val permissionStates = permissionsToCheck.map { (label, perm) ->
      val granted = ContextCompat.checkSelfPermission(context, perm) == PackageManager.PERMISSION_GRANTED
      mapOf(
        "name" to label,
        "permission" to perm,
        "status" to if (granted) "Granted" else "Denied"
      )
    }

    val playServicesInstalled = try {
      context.packageManager.getPackageInfo("com.google.android.gms", 0)
      true
    } catch (_: Exception) {
      false
    }

    return mapOf(
      "isDeviceSecure" to isDeviceSecure,
      "isKeyguardLocked" to isKeyguardLocked,
      "encryptionStatus" to encryptionStatus,
      "securityPatch" to if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) Build.VERSION.SECURITY_PATCH else null,
      "androidVersion" to Build.VERSION.RELEASE,
      "apiLevel" to Build.VERSION.SDK_INT,
      "permissionStates" to permissionStates,
      "playIntegrityStatus" to if (playServicesInstalled) {
        "Google Play Services present (Server verification not configured)"
      } else {
        "Not Available (Google Play Services missing)"
      }
    )
  }
}
