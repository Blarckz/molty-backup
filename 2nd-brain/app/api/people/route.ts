import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const peoplePath = path.join(process.cwd(), 'content', 'people.json');

type Contact = {
  id: string;
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  tags?: string[];
  notes?: string;
  lastContact?: string;
  followUp?: string;
};

type PeopleData = { contacts: Contact[] };

function load(): PeopleData {
  if (!fs.existsSync(peoplePath)) return { contacts: [] };
  try {
    return JSON.parse(fs.readFileSync(peoplePath, 'utf8'));
  } catch {
    return { contacts: [] };
  }
}

function save(data: PeopleData) {
  fs.mkdirSync(path.dirname(peoplePath), { recursive: true });
  fs.writeFileSync(peoplePath, JSON.stringify(data, null, 2), 'utf8');
}

function log(kind: string, msg: string, meta?: Record<string, unknown>) {
  const p = path.join(process.cwd(), 'content', 'activity.jsonl');
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.appendFileSync(p, JSON.stringify({ ts: Date.now(), kind, msg, meta }) + '\n', 'utf8');
}

export async function GET() {
  return NextResponse.json(load());
}

export async function PUT(req: Request) {
  const body = (await req.json()) as PeopleData;
  save(body);
  log('people.save', 'Saved People/Contacts');
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  const contact = (await req.json()) as Contact;
  const data = load();
  const idx = data.contacts.findIndex((c) => c.id === contact.id);
  if (idx >= 0) {
    data.contacts[idx] = contact;
  } else {
    data.contacts.push(contact);
  }
  save(data);
  log('people.add', `Added/updated contact: ${contact.name}`);
  return NextResponse.json({ ok: true });
}
