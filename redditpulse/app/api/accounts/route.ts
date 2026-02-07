import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'account-subs.json');

interface Account {
  username: string;
  color: string;
  status: string;
  subs: string[];
}

interface AccountData {
  accounts: Account[];
  updatedAt: string;
  source: string;
}

let cached: AccountData | null = null;

function loadData(): AccountData {
  if (cached) return cached;
  try {
    cached = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    cached = { accounts: [], updatedAt: '', source: '' };
  }
  return cached!;
}

/**
 * GET /api/accounts
 *   - No params: returns all accounts with their assigned subs
 *   - ?sub=collegesluts: returns which account owns this sub
 *   - ?account=Norablinkx: returns that account's subs
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sub = searchParams.get('sub');
  const account = searchParams.get('account');
  
  const data = loadData();
  
  if (sub) {
    const subLower = sub.toLowerCase();
    for (const acct of data.accounts) {
      const match = acct.subs.find(s => s.toLowerCase() === subLower);
      if (match) {
        return NextResponse.json({
          subreddit: match,
          account: acct.username,
          accountColor: acct.color,
          accountStatus: acct.status,
        });
      }
    }
    return NextResponse.json({ subreddit: sub, account: null });
  }
  
  if (account) {
    const acctLower = account.toLowerCase();
    const acct = data.accounts.find(a => a.username.toLowerCase() === acctLower);
    if (!acct) {
      return NextResponse.json({ error: `Account '${account}' not found` }, { status: 404 });
    }
    return NextResponse.json(acct);
  }
  
  // Build reverse lookup: sub → account
  const subToAccount: Record<string, { account: string; color: string; status: string }> = {};
  for (const acct of data.accounts) {
    for (const s of acct.subs) {
      subToAccount[s.toLowerCase()] = {
        account: acct.username,
        color: acct.color,
        status: acct.status,
      };
    }
  }
  
  return NextResponse.json({
    accounts: data.accounts.map(a => ({
      username: a.username,
      color: a.color,
      status: a.status,
      subCount: a.subs.length,
      subs: a.subs,
    })),
    subToAccount,
    updatedAt: data.updatedAt,
  });
}
