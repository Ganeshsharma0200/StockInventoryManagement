export function calculateInvoiceTotals(payload) {
  const items = Array.isArray(payload.items) ? payload.items : [];
  const normalizedItems = items
    .filter((item) => item.name && Number(item.quantity) > 0 && Number(item.price) >= 0)
    .map((item) => {
      const quantity = Number(item.quantity);
      const price = Number(item.price);
      return {
        name: item.name.trim(),
        description: item.description?.trim() || "",
        quantity,
        price,
        total: quantity * price
      };
    });

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.total, 0);
  const discount = Math.max(Number(payload.discount || 0), 0);
  const tax = Math.max(Number(payload.tax || 0), 0);
  const totalAmount = Math.max(subtotal - discount + tax, 0);

  return {
    items: normalizedItems,
    subtotal,
    discount,
    tax,
    totalAmount
  };
}

export function autoStatus(invoice) {
  if (invoice.status === "paid") return "paid";
  if (new Date(invoice.dueDate) < new Date()) return "overdue";
  return invoice.status || "pending";
}
