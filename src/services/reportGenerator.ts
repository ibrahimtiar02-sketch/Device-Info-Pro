import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';
import { DeviceInfoProNative } from '@modules/device-info';
import { testRepository } from '@/repositories/testRepository';
import { chargingRepository } from '@/repositories/chargingRepository';
import { formatBytes, formatUptime } from '@/utils/formatters';

export interface GeneratedReportPayload {
  title: string;
  plainText: string;
  html: string;
}

export async function buildDeviceReportPayload(type: 'full' | 'quick'): Promise<GeneratedReportPayload> {
  const summary = await DeviceInfoProNative.getDashboardSummary();
  const timestamp = new Date().toISOString();
  const title = `${summary.manufacturer} ${summary.model} (${type.toUpperCase()} Report)`;

  if (type === 'quick') {
    const lines = [
      `DEVICE INFO PRO — QUICK REPORT`,
      `Generated: ${timestamp}`,
      `Device: ${summary.manufacturer} ${summary.model} (${summary.deviceName})`,
      `Android: ${summary.androidVersion} (API ${summary.apiLevel})`,
      `CPU: ${summary.cpuName ?? 'N/A'} (${summary.cpuCores} cores)`,
      `GPU: ${summary.gpuRenderer ?? 'N/A'}`,
      `RAM: ${formatBytes(summary.ramUsedBytes)} / ${formatBytes(summary.ramTotalBytes)} (${summary.ramUsagePct.toFixed(1)}%)`,
      `Storage: ${formatBytes(summary.storageUsedBytes)} / ${formatBytes(summary.storageTotalBytes)} (${summary.storageUsagePct.toFixed(1)}%)`,
      `Battery: ${summary.batteryLevel ?? 'N/A'}% (${summary.isCharging ? 'Charging' : 'Discharging'})`,
      `Display: ${summary.displayResolution} @ ${Math.round(summary.refreshRateHz)} Hz`,
      `Sensors: ${summary.sensorsCount} | Network: ${summary.networkStatus}`,
    ];
    const plainText = lines.join('\n');
    const html = `<html><body style="font-family:sans-serif;padding:24px;"><h2>${title}</h2><pre>${plainText}</pre></body></html>`;
    return { title, plainText, html };
  }

  const [device, system, cpu, gpu, battery, security, tests, charging] = await Promise.all([
    DeviceInfoProNative.getDeviceInfo(),
    DeviceInfoProNative.getSystemInfo(),
    DeviceInfoProNative.getCpuInfo(),
    DeviceInfoProNative.getGpuInfo(),
    DeviceInfoProNative.getBatteryInfo(),
    DeviceInfoProNative.getSecurityInfo(),
    testRepository.listHistory(20),
    chargingRepository.listRecentSessions(10),
  ]);

  const lines = [
    `DEVICE INFO PRO — FULL DIAGNOSTIC REPORT`,
    `Generated: ${timestamp}`,
    ``,
    `[DEVICE]`,
    `Manufacturer: ${device.manufacturer} | Brand: ${device.brand} | Model: ${device.model}`,
    `Hardware: ${device.hardware} | Board: ${device.board} | ABIs: ${device.supportedAbis.join(', ')}`,
    ``,
    `[SYSTEM]`,
    `Android: ${system.androidVersion} (API ${system.apiLevel}) | Patch: ${system.securityPatch ?? 'N/A'}`,
    `Uptime: ${formatUptime(system.uptimeMs)} | Locale: ${system.locale}`,
    ``,
    `[CPU & GPU]`,
    `Processor: ${cpu.processorName} (${cpu.coreCount} cores, ${cpu.architecture})`,
    `GPU: ${gpu.renderer ?? 'N/A'} | Vendor: ${gpu.vendor ?? 'N/A'} | Vulkan: ${gpu.vulkanSupported}`,
    ``,
    `[MEMORY & STORAGE]`,
    `RAM: ${formatBytes(summary.ramUsedBytes)} / ${formatBytes(summary.ramTotalBytes)} (${summary.ramUsagePct.toFixed(1)}%)`,
    `Storage: ${formatBytes(summary.storageUsedBytes)} / ${formatBytes(summary.storageTotalBytes)} (${summary.storageUsagePct.toFixed(1)}%)`,
    ``,
    `[BATTERY]`,
    `Level: ${battery.levelPct ?? 'N/A'}% | Status: ${battery.status} (${battery.chargingSource})`,
    `Voltage: ${battery.voltageVolts?.toFixed(3) ?? 'N/A'} V | Current: ${battery.currentAmps?.toFixed(3) ?? 'N/A'} A | Power: ${battery.powerWatts?.toFixed(2) ?? 'N/A'} W`,
    `Temperature: ${battery.temperatureC?.toFixed(1) ?? 'N/A'} °C | Health: ${battery.health}`,
    ``,
    `[SECURITY]`,
    `Screen Lock: ${security.isDeviceSecure} | Encryption: ${security.encryptionStatus}`,
    ``,
    `[RECENT DIAGNOSTIC TESTS (${tests.length})]`,
    ...tests.map((t) => `- ${t.testId}: ${t.status} (${t.resultSummary})`),
    ``,
    `[CHARGING SESSIONS (${charging.length})]`,
    ...charging.map((c) => `- ${c.chargingSource}: ${c.startLevel}% -> ${c.endLevel ?? '…'}% | Max ${c.maxPowerWatts?.toFixed(1) ?? 'N/A'} W`),
  ];

  const plainText = lines.join('\n');
  const html = `
    <html>
      <body style="font-family: Arial, sans-serif; padding: 24px; color: #0F172A;">
        <h1 style="color: #0077B6;">Device Info Pro — Full Report</h1>
        <p style="color: #64748B;">Generated: ${timestamp}</p>
        <hr />
        <pre style="white-space: pre-wrap; font-size: 12px; line-height: 1.5;">${plainText}</pre>
      </body>
    </html>
  `;

  return { title, plainText, html };
}

export async function exportReportFile(
  payload: GeneratedReportPayload,
  format: 'pdf' | 'txt'
): Promise<string> {
  const safeBase = `DeviceInfoPro_${Date.now()}`;
  if (format === 'pdf') {
    const { uri } = await Print.printToFileAsync({ html: payload.html });
    return uri;
  }

  const txtUri = `${FileSystem.documentDirectory}${safeBase}.txt`;
  await FileSystem.writeAsStringAsync(txtUri, payload.plainText, {
    encoding: FileSystem.EncodingType.UTF8,
  });
  return txtUri;
}
