import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { items, customerInfo } = body

    const supabase = await createClient()

    // Get current user if logged in
    const {
      data: { user },
    } = await supabase.auth.getUser()

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`

    // Calculate total
    const totalAmount = items.reduce((sum: number, item: { price: number }) => sum + item.price, 0)

    // Create order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user?.id || null,
        guest_name: customerInfo.name,
        guest_email: customerInfo.email || null,
        guest_phone: customerInfo.phone,
        total_amount: totalAmount,
        payment_status: "pending",
      })
      .select()
      .single()

    if (orderError) throw orderError

    // Create order items
    const orderItems = items.map((item: { id: string; title: string; price: number }) => ({
      order_id: order.id,
      photo_id: item.id,
      photo_title: item.title,
      price: item.price,
    }))

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems)

    if (itemsError) throw itemsError

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.order_number,
        totalAmount: order.total_amount,
      },
    })
  } catch (error) {
    console.error("Error creating order:", error)
    return NextResponse.json({ success: false, error: "Failed to create order" }, { status: 500 })
  }
}
