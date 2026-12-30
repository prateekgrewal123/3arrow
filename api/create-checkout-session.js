import Stripe from 'stripe';

// Stripe Secret Key is loaded securely from Vercel Environment Variables (NEVER hardcode it here)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
  // Allow CORS for GitHub Pages / custom domain
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(500).json({
      error: 'STRIPE_SECRET_KEY is not set in Vercel Environment Variables. Add it with Key = STRIPE_SECRET_KEY and Redeploy.'
    });
  }

  try {
    const { items, customerEmail, orderId, successUrl, cancelUrl } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'No items provided for checkout.' });
    }

    // Convert quote items to Stripe line_items (amounts in cents)
    const line_items = items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: {
          name: item.label,
        },
        unit_amount: Math.round(Number(item.total) * 100),
      },
      quantity: 1,
    }));

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: customerEmail || undefined,
      client_reference_id: orderId || undefined,
      line_items,
      success_url: successUrl || `https://3arrowservices.com/thank-you.html?orderId=${encodeURIComponent(orderId || '')}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || 'https://3arrowservices.com/#quote?payment=cancelled',
      payment_intent_data: {
        statement_descriptor: '3 ARROW LOGISTICS',
      },
    });

    return res.status(200).json({ url: session.url, id: session.id });
  } catch (err) {
    console.error('Stripe Checkout Error:', err);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
}
