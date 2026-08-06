import {type NextRequest, NextResponse} from 'next/server'
import {revalidateTag} from 'next/cache'
import {parseBody} from 'next-sanity/webhook'
import {clientKeyFromRequest, isRateLimited} from '@/lib/rate-limit'

const MAX_SIGNATURE_AGE_MS = 5 * 60 * 1000

type WebhookPayload = {tags?: string[]}

function isFreshSignature(req: NextRequest): boolean {
  const sig = req.headers.get('sanity-webhook-signature')
  const t = Number(sig?.match(/^t=(\d+)/)?.[1])
  if (!t || Number.isNaN(t)) return false
  return Date.now() - t <= MAX_SIGNATURE_AGE_MS
}

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret) {
    return new Response('Missing SANITY_REVALIDATE_SECRET', {status: 500})
  }

  if (isRateLimited(clientKeyFromRequest(req))) {
    return new Response('Too many requests', {status: 429})
  }

  if (!isFreshSignature(req)) {
    return new Response('Stale or missing signature timestamp', {status: 401})
  }

  try {
    const {isValidSignature, body} = await parseBody<WebhookPayload>(
      req,
      secret,
      true,
    )

    if (!isValidSignature) {
      return new Response('Invalid signature', {status: 401})
    }

    if (!body?.tags || !Array.isArray(body.tags) || body.tags.length === 0) {
      return new Response('Missing or invalid tags array', {status: 400})
    }

    const sanitized = body.tags.filter(
      (t): t is string => typeof t === 'string' && t.length > 0 && t.length < 256,
    )

    for (const tag of sanitized) {
      revalidateTag(tag, 'max')
    }

    return NextResponse.json({revalidated: sanitized, now: Date.now()})
  } catch (err) {
    console.error('Revalidate tag webhook error', err)
    return new Response('Internal webhook error', {status: 500})
  }
}
