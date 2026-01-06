import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { orderId, status, transactionId } = body

    const supabase = await createClient()

    const { error } = await supabase
      .from("orders")
      .update({
        payment_status: status,
        midtrans_transaction_id: transactionId,
      })
      .eq("id", orderId)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating payment:", error)
    return NextResponse.json({ success: false, error: "Failed to update payment" }, { status: 500 })
  }
}
