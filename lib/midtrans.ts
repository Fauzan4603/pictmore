// Midtrans configuration and utilities
// NOTE: These are optional. The current implementation uses WhatsApp direct payment.
// If you want to enable full Midtrans integration, add these environment variables:
// - MIDTRANS_SERVER_KEY (server-side only)
// - MIDTRANS_IS_PRODUCTION

export const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || ""
export const MIDTRANS_IS_PRODUCTION = process.env.MIDTRANS_IS_PRODUCTION === "true"

export const MIDTRANS_BASE_URL = MIDTRANS_IS_PRODUCTION
  ? "https://api.midtrans.com"
  : "https://api.sandbox.midtrans.com"

// For full Midtrans Snap integration, you'll need to handle this in a server action

export interface MidtransTransactionParams {
  transaction_details: {
    order_id: string
    gross_amount: number
  }
  item_details: Array<{
    id: string
    price: number
    quantity: number
    name: string
  }>
  customer_details: {
    first_name: string
    email?: string
    phone: string
  }
}

export async function createMidtransTransaction(params: MidtransTransactionParams) {
  const authString = Buffer.from(MIDTRANS_SERVER_KEY + ":").toString("base64")

  const response = await fetch(`${MIDTRANS_BASE_URL}/v2/charge`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${authString}`,
    },
    body: JSON.stringify({
      ...params,
      payment_type: "gopay",
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error_messages?.[0] || "Failed to create transaction")
  }

  return response.json()
}

export async function getSnapToken(params: MidtransTransactionParams) {
  const authString = Buffer.from(MIDTRANS_SERVER_KEY + ":").toString("base64")

  const response = await fetch(`${MIDTRANS_BASE_URL}/v1/payment-links`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${authString}`,
    },
    body: JSON.stringify(params),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error_messages?.[0] || "Failed to get snap token")
  }

  return response.json()
}
