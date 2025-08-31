import type { Handler, HandlerEvent } from "@netlify/functions";

const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const { ZIINA_TOKEN } = process.env;
  if (!ZIINA_TOKEN) {
    return { statusCode: 500, body: JSON.stringify({ error: "Missing API token." }) };
  }
  
  // The payment intent ID will be in the path, e.g., /api/get-intent/pi_xxxx
  // Netlify rewrites /api/get-intent/:id to /.netlify/functions/get-intent?id=:id
  const pathParts = event.path.split('/');
  const intentId = pathParts[pathParts.length - 1];

  if (!intentId || !intentId.startsWith('pi_')) {
    return { statusCode: 400, body: JSON.stringify({ error: "Payment Intent ID is required." }) };
  }

  try {
    const response = await fetch(`https://api-v2.ziina.com/api/payment_intent/${intentId}`, {
      headers: {
        "Authorization": `Bearer ${ZIINA_TOKEN}`,
        "Content-Type": "application/json",
      },
    });
    
    const data = await response.json();

    if (!response.ok) {
      return { statusCode: response.status, body: JSON.stringify({ error: "Failed to fetch payment intent.", details: data }) };
    }

    return {
      statusCode: 200,
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json' }
    };
  } catch (error) {
     console.error("Server Error:", error);
    return { statusCode: 500, body: JSON.stringify({ error: "An internal server error occurred." }) };
  }
};

export { handler };
