package com.deviceinfopro.module

import android.Manifest
import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothManager
import android.content.Context
import android.content.pm.PackageManager
import android.hardware.usb.UsbManager
import android.location.Location
import android.location.LocationManager
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.wifi.WifiManager
import android.nfc.NfcAdapter
import android.os.Build
import androidx.core.content.ContextCompat
import java.net.Inet4Address
import java.net.NetworkInterface

object ConnectivityProvider {

  fun getLocationInfo(context: Context): Map<String, Any?> {
    val lm = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
    val pm = context.packageManager
    val hasGpsHardware = pm.hasSystemFeature(PackageManager.FEATURE_LOCATION_GPS)
    val locationEnabled = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      lm.isLocationEnabled
    } else {
      lm.isProviderEnabled(LocationManager.GPS_PROVIDER) ||
        lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)
    }

    val fineGranted = ContextCompat.checkSelfPermission(
      context,
      Manifest.permission.ACCESS_FINE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED
    val coarseGranted = ContextCompat.checkSelfPermission(
      context,
      Manifest.permission.ACCESS_COARSE_LOCATION
    ) == PackageManager.PERMISSION_GRANTED

    if (!fineGranted && !coarseGranted) {
      return mapOf(
        "permissionGranted" to false,
        "locationServicesEnabled" to locationEnabled,
        "gpsHardwareAvailable" to hasGpsHardware,
        "gpsProviderEnabled" to lm.isProviderEnabled(LocationManager.GPS_PROVIDER),
        "provider" to null,
        "latitude" to null,
        "longitude" to null,
        "accuracyMeters" to null
      )
    }

    @SuppressLint("MissingPermission")
    val lastLocation: Location? = try {
      lm.getLastKnownLocation(LocationManager.GPS_PROVIDER)
        ?: lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
    } catch (_: Exception) {
      null
    }

    return mapOf(
      "permissionGranted" to true,
      "locationServicesEnabled" to locationEnabled,
      "gpsHardwareAvailable" to hasGpsHardware,
      "gpsProviderEnabled" to lm.isProviderEnabled(LocationManager.GPS_PROVIDER),
      "provider" to lastLocation?.provider,
      "latitude" to lastLocation?.latitude,
      "longitude" to lastLocation?.longitude,
      "accuracyMeters" to lastLocation?.accuracy?.toDouble()
    )
  }

  fun getNetworkInfo(context: Context): Map<String, Any?> {
    val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
    val wm = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
    val activeNetwork = cm.activeNetwork
    val caps = activeNetwork?.let { cm.getNetworkCapabilities(it) }

    val connectionType = when {
      caps == null -> "Disconnected"
      caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> "Wi-Fi"
      caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> "Mobile Data"
      caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> "Ethernet"
      caps.hasTransport(NetworkCapabilities.TRANSPORT_VPN) -> "VPN"
      else -> "Other"
    }

    val internetAvailable = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true &&
      caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)

    val capabilitiesList = mutableListOf<String>()
    if (caps != null) {
      if (caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)) capabilitiesList.add("INTERNET")
      if (caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)) capabilitiesList.add("VALIDATED")
      if (caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED)) capabilitiesList.add("UNMETERED")
      if (caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_VPN)) capabilitiesList.add("NOT_VPN")
    }

    val localIp = getLocalIpv4Address()

    return mapOf(
      "connectionType" to connectionType,
      "wifiEnabled" to wm.isWifiEnabled,
      "internetAvailable" to internetAvailable,
      "localIp" to localIp,
      "downstreamBandwidthKbps" to caps?.linkDownstreamBandwidthKbps,
      "upstreamBandwidthKbps" to caps?.linkUpstreamBandwidthKbps,
      "capabilities" to capabilitiesList
    )
  }

  fun getWirelessInfo(context: Context): Map<String, Any?> {
    val pm = context.packageManager
    val wm = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager
    val bm = context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager
    val btAdapter: BluetoothAdapter? = bm?.adapter
    val nfcAdapter: NfcAdapter? = NfcAdapter.getDefaultAdapter(context)
    val usbManager = context.getSystemService(Context.USB_SERVICE) as UsbManager

    val btSupported = pm.hasSystemFeature(PackageManager.FEATURE_BLUETOOTH)
    val bleSupported = pm.hasSystemFeature(PackageManager.FEATURE_BLUETOOTH_LE)
    val btConnectGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      ContextCompat.checkSelfPermission(context, Manifest.permission.BLUETOOTH_CONNECT) ==
        PackageManager.PERMISSION_GRANTED
    } else {
      true
    }

    @SuppressLint("MissingPermission")
    val pairedDevices: List<String> = if (btAdapter != null && btConnectGranted) {
      try {
        btAdapter.bondedDevices?.mapNotNull { it.name ?: it.address } ?: emptyList()
      } catch (_: Exception) {
        emptyList()
      }
    } else {
      emptyList()
    }

    val usbDevices = try {
      usbManager.deviceList.values.map { dev ->
        "${dev.productName ?: "USB Device"} (VID:${dev.vendorId} PID:${dev.productId})"
      }
    } catch (_: Exception) {
      emptyList()
    }

    return mapOf(
      "wifiSupported" to pm.hasSystemFeature(PackageManager.FEATURE_WIFI),
      "wifiEnabled" to wm.isWifiEnabled,
      "bluetoothSupported" to btSupported,
      "bleSupported" to bleSupported,
      "bluetoothEnabled" to (btAdapter?.isEnabled ?: false),
      "bluetoothPermissionGranted" to btConnectGranted,
      "pairedBluetoothDevices" to pairedDevices,
      "nfcSupported" to (nfcAdapter != null),
      "nfcEnabled" to (nfcAdapter?.isEnabled ?: false),
      "usbHostSupported" to pm.hasSystemFeature(PackageManager.FEATURE_USB_HOST),
      "connectedUsbDevices" to usbDevices
    )
  }

  private fun getLocalIpv4Address(): String? {
    return try {
      NetworkInterface.getNetworkInterfaces()?.toList()?.flatMap { it.inetAddresses.toList() }
        ?.firstOrNull { !it.isLoopbackAddress && it is Inet4Address }
        ?.hostAddress
    } catch (_: Exception) {
      null
    }
  }
}
