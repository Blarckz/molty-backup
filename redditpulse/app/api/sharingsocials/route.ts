import { NextResponse } from 'next/server';

const API_KEY = '9db95910f69de93f0500b49190a23cc338d6209ff687f1b0c135f9b7416922e4';
const API_URL = 'https://sharingsocials.com/api/v1/links';

export async function GET() {
  try {
    const res = await fetch(API_URL, {
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Accept': 'application/json',
      },
      next: { revalidate: 300 }, // cache 5 min
    });

    if (!res.ok) {
      const text = await res.text();
      console.error('SharingSocials API error:', res.status, text);
      return NextResponse.json(
        { error: 'Failed to fetch from SharingSocials', status: res.status },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error('SharingSocials proxy error:', err);
    return NextResponse.json(
      { error: 'Internal proxy error' },
      { status: 500 }
    );
  }
}
