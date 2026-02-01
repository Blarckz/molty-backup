import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

interface Device {
  serial: string;
  model?: string;
  status: 'online' | 'offline' | 'unauthorized';
  battery?: number;
  screen?: boolean;
  app?: string;
}

async function runAdb(command: string): Promise<string> {
  try {
    const { stdout } = await execAsync(`adb ${command}`, { timeout: 10000 });
    return stdout.trim();
  } catch (err: any) {
    return '';
  }
}

async function getDeviceInfo(serial: string): Promise<Partial<Device>> {
  const info: Partial<Device> = {};

  try {
    // Get model name
    const model = await runAdb(`-s ${serial} shell getprop ro.product.model`);
    if (model) info.model = model;

    // Get battery level
    const batteryOut = await runAdb(`-s ${serial} shell dumpsys battery | grep level`);
    const batteryMatch = batteryOut.match(/level:\s*(\d+)/);
    if (batteryMatch) info.battery = parseInt(batteryMatch[1]);

    // Get current app
    const focusOut = await runAdb(`-s ${serial} shell "dumpsys window | grep mCurrentFocus"`);
    const appMatch = focusOut.match(/\{[^}]*\s([^\s/]+)\/[^\s}]+\}/);
    if (appMatch) info.app = appMatch[1].split('.').pop();

    // Get screen state
    const screenOut = await runAdb(`-s ${serial} shell dumpsys power | grep "Display Power"`);
    info.screen = screenOut.includes('state=ON');
  } catch (err) {
    // Ignore individual property errors
  }

  return info;
}

export async function GET() {
  try {
    // Get list of devices
    const devicesOutput = await runAdb('devices');
    const lines = devicesOutput.split('\n').filter(line => line.includes('\t'));

    const devices: Device[] = [];

    for (const line of lines) {
      const [serial, state] = line.split('\t');
      
      let status: Device['status'];
      if (state === 'device') {
        status = 'online';
      } else if (state === 'unauthorized') {
        status = 'unauthorized';
      } else {
        status = 'offline';
      }

      const device: Device = {
        serial,
        status,
      };

      // Get additional info for online devices
      if (status === 'online') {
        const info = await getDeviceInfo(serial);
        Object.assign(device, info);
      }

      devices.push(device);
    }

    return NextResponse.json({
      devices,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching devices:', error);
    return NextResponse.json({ 
      devices: [],
      error: 'Failed to fetch devices. Is ADB installed?'
    });
  }
}
