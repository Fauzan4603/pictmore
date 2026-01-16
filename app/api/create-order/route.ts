import { createAdminClient } from "@/lib/supabase/admin"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { items, customerInfo } = body

    const supabase = createAdminClient()

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`

    // Calculate total
    const totalAmount = items.reduce((sum: number, item: { price: number }) => sum + item.price, 0)

    console.log("[v0] Creating order with data:", {
      orderNumber,
      customerInfo,
      totalAmount,
      itemCount: items.length,
    })

    // Create order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: customerInfo.userId || null,
        guest_name: customerInfo.name,
        guest_email: customerInfo.email || null,
        guest_phone: customerInfo.phone,
        total_amount: totalAmount,
        payment_status: "pending",
      })
      .select()
      .single()

    if (orderError) {
      console.error("[v0] Order creation error:", orderError)
      throw orderError
    }

    console.log("[v0] Order created successfully:", order.id)

    // Create order items
    const orderItems = items.map((item: { id: string; title: string; price: number }) => ({
      order_id: order.id,
      photo_id: item.id,
      photo_title: item.title,
      price: item.price,
    }))

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems)

    if (itemsError) {
      console.error("[v0] Order items creation error:", itemsError)
      throw itemsError
    }

    console.log("[v0] Order items created successfully")

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.order_number,
        totalAmount: order.total_amount,
      },
    })
  } catch (error) {
    console.error("[v0] Error creating order:", error)
    return NextResponse.json({ success: false, error: "Failed to create order" }, { status: 500 })
  }
}
