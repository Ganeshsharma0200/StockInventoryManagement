function escapeCsv(value) {
  if (value === null || value === undefined) return "";
  const text = String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(rows) {
  const headers = [
    "Invoice Number",
    "Customer",
    "Amount",
    "Status",
    "Invoice Date",
    "Due Date",
    "Paid Date"
  ];

  const lines = rows.map((invoice) => [
    invoice.invoiceNumber,
    invoice.customerId?.name || "",
    invoice.totalAmount,
    invoice.status,
    invoice.invoiceDate ? invoice.invoiceDate.toISOString().slice(0, 10) : "",
    invoice.dueDate ? invoice.dueDate.toISOString().slice(0, 10) : "",
    invoice.paidDate ? invoice.paidDate.toISOString().slice(0, 10) : ""
  ]);

  return [headers, ...lines].map((line) => line.map(escapeCsv).join(",")).join("\n");
}
