import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

export function getGoogleAuth() {
  const saPath = path.join(process.env.HOME || '', '.clawdbot', 'secrets', 'sa.json');
  const raw = fs.readFileSync(saPath, 'utf8');
  const creds = JSON.parse(raw);

  return new google.auth.JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: [
      // Write access (you shared the sheet with the service account)
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/drive',
    ],
  });
}

export async function sheetsClient() {
  const auth = getGoogleAuth();
  await auth.authorize();
  return google.sheets({ version: 'v4', auth });
}
