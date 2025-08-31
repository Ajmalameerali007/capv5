import type { Handler, HandlerEvent } from "@netlify/functions";
import crypto from 'crypto';

// This declaration makes Buffer available to TypeScript without needing @types/node.
// It is safe because Netlify Functions run in a Node.js environment where Buffer is a global.
interface Buffer extends Uint8Array {}
declare var Buffer: {
    from(string: string, encoding?: string): Buffer;
};

const ALLOWED_IPS = ["3.29.184.186", "3.29.190.95", "20.233.47.127"];

const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const { ZIINA_WEBHOOK_SECRET } = process.env;
  if (!ZIINA_WEBHOOK_SECRET) {
      console.error("Webhook secret is not configured.");
      return { statusCode: 500, body: "Internal Server Error" };
  }

  // 1. IP Allowlisting
  const sourceIp = event.headers['x-nf-client-connection-ip'] || event.headers['x-forwarded-for']?.split(',')[0].trim();
  if (!sourceIp || !ALLOWED_IPS.includes(sourceIp)) {
    console.warn(`Webhook request from disallowed IP: ${sourceIp}`);
    return { statusCode: 403, body: "Forbidden: IP address not allowed" };
  }

  // 2. HMAC Signature Verification
  const signature = event.headers['x-hmac-signature'];
  const rawBody = event.body;

  if (!signature || !rawBody) {
    return { statusCode: 400, body: "Bad Request: Missing signature or body" };
  }

  const hmac = crypto.createHmac('sha256', ZIINA_WEBHOOK_SECRET);
  const digest = hmac.update(rawBody).digest('hex');

  const signaturesMatch = crypto.timingSafeEqual(Buffer.from(digest, 'hex'), Buffer.from(signature, 'hex'));

  if (!signaturesMatch) {
    console.warn("Webhook signature verification failed.");
    return { statusCode: 401, body: "Unauthorized: Invalid signature" };
  }

  // 3. Process the event
  try {
    const payload = JSON.parse(rawBody);
    
    if (payload.event === "payment_intent.status.updated") {
      const intent = payload.data.payment_intent;
      console.log(`Received status update for intent ${intent.id}: ${intent.status}`);
      
      // STUB: Implement your business logic here.
      // In a real application, you would look up the booking associated with this
      // payment intent and update its status in your database.
      if (intent.status === "completed") {
        console.log(`Payment for ${intent.id} completed successfully. Mark associated order as paid.`);
        // e.g., db.bookings.update({ where: { paymentIntentId: intent.id }, data: { status: 'Paid' } });
      } else if (intent.status === "failed") {
        console.error(`Payment for ${intent.id} failed. Reason:`, intent.latest_error);
         // e.g., db.bookings.update({ where: { paymentIntentId: intent.id }, data: { status: 'Payment Failed' } });
      }
    }
    
    return { statusCode: 200, body: `{"status":"received"}` };

  } catch (error) {
    console.error("Error processing webhook:", error);
    return { statusCode: 400, body: "Bad Request: Invalid JSON payload" };
  }
};

export { handler };
