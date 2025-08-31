import type { Handler, HandlerEvent } from "@netlify/functions";

const handler: Handler = async (event: HandlerEvent) => {
  // Only allow POST
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const { ZIINA_TOKEN } = process.env;
  if (!ZIINA_TOKEN) {
    return { statusCode: 500, body: JSON.stringify({ error: "Missing API token." }) };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const { amountFils, currency, message } = body;

    if (!amountFils || amountFils < 200) { // Min 2 AED
      return { statusCode: 400, body: JSON.stringify({ error: "Amount must be at least 2 AED." }) };
    }

    // Replace this with your actual public URL in production
    const PUBLIC_BASE_URL = "https://example.com"; 
    const TEST_MODE = true; // Set to false for production

    const ziinaPayload = {
      amount: amountFils,
      currency_code: currency || "AED",
      message: message || "Capital Rental Cars Booking",
      success_url: `${PUBLIC_BASE_URL}/?state=success&pi={PAYMENT_INTENT_ID}`,
      cancel_url: `${PUBLIC_BASE_URL}/?state=cancel&pi={PAYMENT_INTENT_ID}`,
      failure_url: `${PUBLIC_BASE_URL}/?state=failure&pi={PAYMENT_INTENT_ID}`,
      test: TEST_MODE,
    };

    const response = await fetch("https://api-v2.ziina.com/api/payment_intent", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${ZIINA_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(ziinaPayload),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Ziina API Error:", data);
      return { statusCode: response.status, body: JSON.stringify({ error: "Failed to create payment intent.", details: data }) };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        payment_intent_id: data.id,
        redirect_url: data.redirect_url,
      }),
      headers: { 'Content-Type': 'application/json' }
    };
  } catch (error) {
    console.error("Server Error:", error);
    return { statusCode: 500, body: JSON.stringify({ error: "An internal server error occurred." }) };
  }
};

export { handler };
