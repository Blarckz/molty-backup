import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const execAsync = promisify(exec);

async function runAdb(serial: string, command: string): Promise<string> {
  try {
    const { stdout } = await execAsync(`adb -s ${serial} ${command}`, { timeout: 15000 });
    return stdout.trim();
  } catch (err: any) {
    throw new Error(err.message || 'ADB command failed');
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { serial, command } = body;

    if (!serial || !command) {
      return NextResponse.json({ error: 'Missing serial or command' }, { status: 400 });
    }

    let result: any = { success: true };

    switch (command) {
      case 'screen-on':
        // Wake device and unlock
        await runAdb(serial, 'shell input keyevent KEYCODE_WAKEUP');
        await runAdb(serial, 'shell input keyevent KEYCODE_MENU');
        result.message = 'Screen turned on';
        break;

      case 'screen-off':
        await runAdb(serial, 'shell input keyevent KEYCODE_SLEEP');
        result.message = 'Screen turned off';
        break;

      case 'screenshot':
        // Take screenshot and pull it
        const timestamp = Date.now();
        const remotePath = `/sdcard/screenshot_${timestamp}.png`;
        const localPath = join(homedir(), '.clawdbot', 'phone-farm', `${serial}_${timestamp}.png`);
        
        await runAdb(serial, `shell screencap -p ${remotePath}`);
        await runAdb(serial, `pull ${remotePath} ${localPath}`);
        await runAdb(serial, `shell rm ${remotePath}`);
        
        result.message = 'Screenshot saved';
        result.path = localPath;
        break;

      case 'home':
        await runAdb(serial, 'shell input keyevent KEYCODE_HOME');
        result.message = 'Pressed home';
        break;

      case 'back':
        await runAdb(serial, 'shell input keyevent KEYCODE_BACK');
        result.message = 'Pressed back';
        break;

      case 'open-instagram':
        await runAdb(serial, 'shell am start -n com.instagram.android/com.instagram.mainactivity.LauncherActivity');
        result.message = 'Opened Instagram';
        break;

      case 'reboot':
        await runAdb(serial, 'reboot');
        result.message = 'Device rebooting';
        break;

      default:
        return NextResponse.json({ error: 'Unknown command' }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Command error:', error);
    return NextResponse.json({ error: error.message || 'Command failed' }, { status: 500 });
  }
}
