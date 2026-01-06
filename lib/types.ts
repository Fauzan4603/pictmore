export type Photo = {
  id: string
  title: string
  description: string | null
  google_drive_file_id: string
  thumbnail_url: string
  price: number
  photographer_id: string
  created_at: string
}

export type Order = {
  id: string
  order_number: string
  user_id: string | null
  guest_name: string | null
  guest_email: string | null
  guest_phone: string
  total_amount: number
  payment_status: "pending" | "paid" | "failed"
  midtrans_order_id: string | null
  midtrans_transaction_id: string | null
  created_at: string
}

export type OrderItem = {
  id: string
  order_id: string
  photo_id: string
  photo_title: string
  price: number
  created_at: string
}

export type CartItem = {
  photo: Photo
  quantity: number
}
