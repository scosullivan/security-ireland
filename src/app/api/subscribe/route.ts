import { NextRequest, NextResponse } from 'next/server';

// Subscribes an email to the Beehiiv publication via Beehiiv's server-side API.
// Because this runs on securityireland.ie (not beehiiv.com), ad blockers and
// tracking protection cannot block it — unlike the client-side embed.
//
// Required environment variables (set in Vercel → Project → Settings → Environment Variables):
//   BEEHIIV_API_KEY         — API key from Beehiiv → Settings → API
//   BEEHIIV_PUBLICATION_ID  — publication id (looks like "pub_xxxxxxxx…")

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  let email: unknown;
  try {
    ({ email } = await req.json());
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  const apiKey = process.env.BEEHIIV_API_KEY;
  const publicationId = process.env.BEEHIIV_PUBLICATION_ID;

  if (!apiKey || !publicationId) {
    console.error('[subscribe] Missing BEEHIIV_API_KEY or BEEHIIV_PUBLICATION_ID env var');
    return NextResponse.json(
      { error: 'Subscriptions are temporarily unavailable. Please try again later.' },
      { status: 500 },
    );
  }

  try {
    const res = await fetch(
      `https://api.beehiiv.com/v2/publications/${publicationId}/subscriptions`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          reactivate_existing: true,
          send_welcome_email: true,
          utm_source: 'securityireland.ie',
          referring_site: 'securityireland.ie',
        }),
      },
    );

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error('[subscribe] Beehiiv API error', res.status, detail);
      return NextResponse.json(
        { error: 'Subscription failed. Please try again.' },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[subscribe] Unexpected error', err);
    return NextResponse.json({ error: 'An error occurred. Please try again.' }, { status: 500 });
  }
}
