import {type NextRequest, NextResponse} from 'next/server'
import {revalidatePath} from 'next/cache'
import {parseBody} from 'next-sanity/webhook'

type WebhookPayload = {path?: string}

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

    if (!body?.path || typeof body.path !== 'string' || !body.path.startsWith('/')) {
      return new Response('Missing or invalid path', {status: 400})
    }

    revalidatePath(body.path)
    return NextResponse.json({revalidated: body.path, now: Date.now()})
  } catch (err) {
    return new Response(`Webhook error: ${(err as Error).message}`, {status: 500})
  }
}
