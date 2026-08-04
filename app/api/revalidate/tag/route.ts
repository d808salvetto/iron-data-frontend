import {type NextRequest, NextResponse} from 'next/server'
import {revalidateTag} from 'next/cache'
import {parseBody} from 'next-sanity/webhook'

type WebhookPayload = {tags?: string[]}

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret) {
    return new Response('Missing SANITY_REVALIDATE_SECRET', {status: 500})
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
    return new Response(`Webhook error: ${(err as Error).message}`, {status: 500})
  }
}
