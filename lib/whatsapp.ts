// WhatsApp utilities
export function generateWhatsAppLink(phoneNumber: string, message: string): string {
  // Remove any non-digit characters
  const cleanPhone = phoneNumber.replace(/\D/g, "")

  // Add country code if not present (assuming Indonesia +62)
  const formattedPhone = cleanPhone.startsWith("62") ? cleanPhone : `62${cleanPhone.replace(/^0/, "")}`

  // Encode message for URL
  const encodedMessage = encodeURIComponent(message)

  return `https://wa.me/${formattedPhone}?text=${encodedMessage}`
}

export function generateOrderInvoiceMessage(
  orderNumber: string,
  items: Array<{ title: string; price: number }>,
  total: number,
): string {
  let message = `*INVOICE PEMBELIAN FOTO*\n\n`
  message += `No. Pesanan: *${orderNumber}*\n\n`
  message += `Detail Foto yang Dipesan:\n`

  items.forEach((item, index) => {
    message += `${index + 1}. ${item.title} - Rp ${item.price.toLocaleString("id-ID")}\n`
  })

  message += `\n*Total: Rp ${total.toLocaleString("id-ID")}*\n\n`
  message += `Pembayaran telah dikonfirmasi. Mohon kirimkan foto HD tanpa watermark sesuai list di atas.\n\n`
  message += `Terima kasih!`

  return message
}
