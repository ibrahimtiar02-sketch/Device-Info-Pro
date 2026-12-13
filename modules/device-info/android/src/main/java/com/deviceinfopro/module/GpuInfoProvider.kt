package com.deviceinfopro.module

import android.content.Context
import android.content.pm.PackageManager
import android.opengl.EGL14
import android.opengl.EGLConfig
import android.opengl.EGLContext
import android.opengl.EGLDisplay
import android.opengl.EGLSurface
import android.opengl.GLES20
import android.os.Build

object GpuInfoProvider {

  @Volatile
  private var cachedInfo: Map<String, Any?>? = null

  /** GPU data is static for the process lifetime, so the costly EGL probe runs only once. */
  fun getGpuInfo(context: Context): Map<String, Any?> {
    cachedInfo?.let { return it }
    return synchronized(this) {
      cachedInfo ?: queryGpuInfo(context).also { cachedInfo = it }
    }
  }

  private fun queryGpuInfo(context: Context): Map<String, Any?> {
    val pm = context.packageManager
    val vulkanSupported = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
      pm.hasSystemFeature(PackageManager.FEATURE_VULKAN_HARDWARE_VERSION) ||
        pm.hasSystemFeature(PackageManager.FEATURE_VULKAN_HARDWARE_LEVEL)
    } else {
      false
    }

    val vulkanVersion = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
      pm.systemAvailableFeatures
        .firstOrNull { it.name == PackageManager.FEATURE_VULKAN_HARDWARE_VERSION }
        ?.version
    } else {
      null
    }

    var renderer: String? = null
    var vendor: String? = null
    var glVersion: String? = null
    var extensions: List<String> = emptyList()

    var display: EGLDisplay = EGL14.EGL_NO_DISPLAY
    var eglContext: EGLContext = EGL14.EGL_NO_CONTEXT
    var surface: EGLSurface = EGL14.EGL_NO_SURFACE

    try {
      display = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY)
      if (display != EGL14.EGL_NO_DISPLAY) {
        val version = IntArray(2)
        if (EGL14.eglInitialize(display, version, 0, version, 1)) {
          val attribList = intArrayOf(
            EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT,
            EGL14.EGL_SURFACE_TYPE, EGL14.EGL_PBUFFER_BIT,
            EGL14.EGL_NONE
          )
          val configs = arrayOfNulls<EGLConfig>(1)
          val numConfigs = IntArray(1)
          if (EGL14.eglChooseConfig(display, attribList, 0, configs, 0, 1, numConfigs, 0) &&
            numConfigs[0] > 0 && configs[0] != null
          ) {
            val contextAttribs = intArrayOf(EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE)
            eglContext = EGL14.eglCreateContext(display, configs[0], EGL14.EGL_NO_CONTEXT, contextAttribs, 0)
            val surfaceAttribs = intArrayOf(EGL14.EGL_WIDTH, 1, EGL14.EGL_HEIGHT, 1, EGL14.EGL_NONE)
            surface = EGL14.eglCreatePbufferSurface(display, configs[0], surfaceAttribs, 0)

            if (eglContext != EGL14.EGL_NO_CONTEXT && surface != EGL14.EGL_NO_SURFACE) {
              if (EGL14.eglMakeCurrent(display, surface, surface, eglContext)) {
                renderer = GLES20.glGetString(GLES20.GL_RENDERER)
                vendor = GLES20.glGetString(GLES20.GL_VENDOR)
                glVersion = GLES20.glGetString(GLES20.GL_VERSION)
                val extStr = GLES20.glGetString(GLES20.GL_EXTENSIONS) ?: ""
                extensions = extStr.split(" ").filter { it.isNotBlank() }
              }
            }
          }
        }
      }
    } catch (_: Exception) {
      // Leave null if EGL context creation is blocked
    } finally {
      if (display != EGL14.EGL_NO_DISPLAY) {
        EGL14.eglMakeCurrent(display, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT)
        if (surface != EGL14.EGL_NO_SURFACE) EGL14.eglDestroySurface(display, surface)
        if (eglContext != EGL14.EGL_NO_CONTEXT) EGL14.eglDestroyContext(display, eglContext)
        EGL14.eglTerminate(display)
      }
    }

    return mapOf(
      "renderer" to renderer,
      "vendor" to vendor,
      "openGlEsVersion" to glVersion,
      "vulkanSupported" to vulkanSupported,
      "vulkanVersionRaw" to vulkanVersion,
      "extensionsCount" to extensions.size,
      "extensions" to extensions.take(40)
    )
  }
}
