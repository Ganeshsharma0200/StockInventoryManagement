import { formatDate } from "./dates.js";

export function normalizeIndianPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith("91") && digits.length === 12) return digits;
  return digits;
}

export function buildReminderMessage(invoice, business, type = "friendly") {
  const customer = invoice.customerId;
  const amount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(invoice.totalAmount || 0);
  const paymentText = business?.upiId
    ? `UPI: ${business.upiId}`
    : business?.paymentLink
      ? `Payment link: ${business.paymentLink}`
      : "the shared payment details";

  if (type === "overdue") {
    return `Hi ${customer.name}, your payment for invoice ${invoice.invoiceNumber} of ${amount} is overdue. Please complete the payment as soon as possible. ${paymentText}. Thank you.`;
  }

  if (type === "final") {
    return `Hi ${customer.name}, this is a final reminder for pending invoice ${invoice.invoiceNumber} of ${amount}. Please complete the payment today. ${paymentText}.`;
  }

  if (type === "due") {
    return `Hi ${customer.name}, your invoice ${invoice.invoiceNumber} of ${amount} is due today. You can pay using ${paymentText}. Thank you.`;
  }

  return `Hi ${customer.name}, this is a friendly reminder for invoice ${invoice.invoiceNumber} of ${amount}. Due date: ${formatDate(invoice.dueDate)}. You can pay using ${paymentText}. Thank you.`;
}

export function buildWhatsAppUrl(phone, message) {
  return `https://wa.me/${normalizeIndianPhone(phone)}?text=${encodeURIComponent(message)}`;
}
