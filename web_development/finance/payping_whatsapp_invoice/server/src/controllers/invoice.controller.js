import PDFDocument from "pdfkit";
import path from "path";
import { fileURLToPath } from "url";
import { BusinessProfile } from "../models/BusinessProfile.js";
import { Customer } from "../models/Customer.js";
import { Invoice } from "../models/Invoice.js";
import { AppError } from "../utils/AppError.js";
import { formatDate } from "../utils/dates.js";
import { autoStatus, calculateInvoiceTotals } from "../utils/invoiceTotals.js";
import { getPlanLimit } from "../utils/planLimits.js";
import { buildReminderMessage, buildWhatsAppUrl } from "../utils/whatsapp.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR"
});

function invoicePayload(req) {
  const totals = calculateInvoiceTotals(req.body);
  if (totals.items.length === 0) {
    throw new AppError("At least one valid item is required", 400);
  }

  return {
    customerId: req.body.customerId,
    invoiceNumber: req.body.invoiceNumber,
    invoiceDate: req.body.invoiceDate,
    dueDate: req.body.dueDate,
    ...totals,
    paymentMethod: req.body.paymentMethod || "",
    notes: req.body.notes || ""
  };
}

async function findOwnedInvoice(userId, id) {
  const invoice = await Invoice.findOne({ _id: id, userId }).populate("customerId");
  if (!invoice) throw new AppError("Invoice not found", 404);
  return invoice;
}

export async function listInvoices(req, res, next) {
  try {
    const query = { userId: req.user._id };
    if (req.query.status) query.status = req.query.status;

    const invoices = await Invoice.find(query).populate("customerId").sort({ createdAt: -1 });
    res.json({ invoices });
  } catch (error) {
    next(error);
  }
}

export async function createInvoice(req, res, next) {
  try {
    const payload = invoicePayload(req);
    if (!payload.customerId || !payload.invoiceNumber || !payload.invoiceDate || !payload.dueDate) {
      throw new AppError("Customer, invoice number, invoice date, and due date are required", 400);
    }

    const customer = await Customer.findOne({ _id: payload.customerId, userId: req.user._id });
    if (!customer) throw new AppError("Customer not found", 404);

    const invoice = await Invoice.create({
      userId: req.user._id,
      ...payload
    });

    res.status(201).json({ invoice: await invoice.populate("customerId") });
  } catch (error) {
    if (error.code === 11000) {
      next(new AppError("Invoice number already exists", 409));
      return;
    }
    next(error);
  }
}

export async function getInvoice(req, res, next) {
  try {
    const invoice = await findOwnedInvoice(req.user._id, req.params.id);
    res.json({ invoice });
  } catch (error) {
    next(error);
  }
}

export async function updateInvoice(req, res, next) {
  try {
    const current = await Invoice.findOne({ _id: req.params.id, userId: req.user._id });
    if (!current) throw new AppError("Invoice not found", 404);
    if (current.status === "paid") {
      throw new AppError("Paid invoices cannot be edited. Mark it pending first if you need changes.", 409);
    }

    const payload = invoicePayload(req);
    const customer = await Customer.findOne({ _id: payload.customerId, userId: req.user._id });
    if (!customer) throw new AppError("Customer not found", 404);

    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: payload },
      { new: true, runValidators: true }
    ).populate("customerId");

    res.json({ invoice });
  } catch (error) {
    if (error.code === 11000) {
      next(new AppError("Invoice number already exists", 409));
      return;
    }
    next(error);
  }
}

export async function deleteInvoice(req, res, next) {
  try {
    const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!invoice) throw new AppError("Invoice not found", 404);
    res.json({ message: "Invoice deleted" });
  } catch (error) {
    next(error);
  }
}

export async function updateInvoiceStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!["pending", "paid", "overdue"].includes(status)) {
      throw new AppError("Status must be pending, paid, or overdue", 400);
    }

    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      {
        $set: {
          status,
          paidDate: status === "paid" ? new Date() : null
        }
      },
      { new: true, runValidators: true }
    ).populate("customerId");

    if (!invoice) throw new AppError("Invoice not found", 404);
    res.json({ invoice });
  } catch (error) {
    next(error);
  }
}

export async function getWhatsAppMessage(req, res, next) {
  try {
    const invoice = await findOwnedInvoice(req.user._id, req.params.id);
    const business = await BusinessProfile.findOne({ userId: req.user._id });
    const type = req.query.type || autoStatus(invoice);
    const message = buildReminderMessage(invoice, business, type);
    const url = buildWhatsAppUrl(invoice.customerId.phone, message);
    res.json({ message, url });
  } catch (error) {
    next(error);
  }
}

function drawRow(doc, y, cols) {
  doc.fontSize(9);
  cols.forEach((col) => {
    doc.text(col.text, col.x, y, { width: col.width, align: col.align || "left" });
  });
}

export async function downloadInvoicePdf(req, res, next) {
  try {
    const invoice = await findOwnedInvoice(req.user._id, req.params.id);
    const business = await BusinessProfile.findOne({ userId: req.user._id });
    const limits = getPlanLimit(req.user.plan);
    const doc = new PDFDocument({ margin: 44, size: "A4" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${invoice.invoiceNumber}.pdf"`);
    doc.pipe(res);

    if (business?.logoUrl && limits.logo) {
      const logoPath = path.join(__dirname, "..", "..", business.logoUrl.replace(/^\//, ""));
      doc.image(logoPath, 44, 36, { fit: [72, 72] });
    }

    doc
      .fontSize(22)
      .font("Helvetica-Bold")
      .text(business?.businessName || req.user.businessName || "PayPing Business", 44, 48, {
        width: 310
      });
    doc
      .fontSize(9)
      .font("Helvetica")
      .fillColor("#4b5563")
      .text([business?.ownerName, business?.email, business?.phone, business?.address].filter(Boolean).join("\n"), 44, 78, {
        width: 260
      });

    doc
      .fillColor("#111827")
      .fontSize(24)
      .font("Helvetica-Bold")
      .text("INVOICE", 390, 48, { align: "right" });
    doc
      .fontSize(10)
      .font("Helvetica")
      .text(`Invoice: ${invoice.invoiceNumber}`, 360, 86, { align: "right" })
      .text(`Date: ${formatDate(invoice.invoiceDate)}`, 360, 104, { align: "right" })
      .text(`Due: ${formatDate(invoice.dueDate)}`, 360, 122, { align: "right" });

    doc
      .moveTo(44, 154)
      .lineTo(552, 154)
      .lineWidth(1)
      .strokeColor("#e5e7eb")
      .stroke();

    doc.fillColor("#111827").font("Helvetica-Bold").fontSize(11).text("Bill To", 44, 178);
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#374151")
      .text(
        [
          invoice.customerId.name,
          invoice.customerId.email,
          invoice.customerId.phone,
          invoice.customerId.address
        ]
          .filter(Boolean)
          .join("\n"),
        44,
        198,
        { width: 240 }
      );

    doc
      .font("Helvetica-Bold")
      .fillColor("#111827")
      .text(`Status: ${invoice.status.toUpperCase()}`, 390, 178, { align: "right" });

    let y = 278;
    doc.rect(44, y - 10, 508, 24).fill("#f3f4f6");
    doc.fillColor("#111827").font("Helvetica-Bold");
    drawRow(doc, y - 2, [
      { text: "Item", x: 52, width: 184 },
      { text: "Qty", x: 278, width: 46, align: "right" },
      { text: "Price", x: 342, width: 82, align: "right" },
      { text: "Total", x: 454, width: 82, align: "right" }
    ]);

    y += 32;
    doc.font("Helvetica").fillColor("#374151");
    invoice.items.forEach((item) => {
      drawRow(doc, y, [
        { text: `${item.name}${item.description ? `\n${item.description}` : ""}`, x: 52, width: 204 },
        { text: item.quantity, x: 278, width: 46, align: "right" },
        { text: currency.format(item.price), x: 342, width: 82, align: "right" },
        { text: currency.format(item.total), x: 454, width: 82, align: "right" }
      ]);
      y += item.description ? 34 : 24;
    });

    y = Math.max(y + 20, 420);
    const totals = [
      ["Subtotal", invoice.subtotal],
      ["Discount", -invoice.discount],
      ["Tax", invoice.tax],
      ["Total", invoice.totalAmount]
    ];

    totals.forEach(([label, value], index) => {
      const bold = label === "Total";
      doc
        .font(bold ? "Helvetica-Bold" : "Helvetica")
        .fontSize(bold ? 13 : 10)
        .fillColor("#111827")
        .text(label, 350, y + index * 24, { width: 90 });
      doc.text(currency.format(value), 442, y + index * 24, { width: 94, align: "right" });
    });

    const detailsY = y + 116;
    doc.font("Helvetica-Bold").fontSize(11).text("Payment Details", 44, detailsY);
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#374151")
      .text(
        [business?.upiId ? `UPI: ${business.upiId}` : "", business?.paymentLink ? `Payment link: ${business.paymentLink}` : ""]
          .filter(Boolean)
          .join("\n") || "Payment details will be shared separately.",
        44,
        detailsY + 18,
        { width: 260 }
      );

    if (invoice.notes) {
      doc.font("Helvetica-Bold").fontSize(11).fillColor("#111827").text("Notes", 44, detailsY + 70);
      doc.font("Helvetica").fontSize(10).fillColor("#374151").text(invoice.notes, 44, detailsY + 88, {
        width: 360
      });
    }

    if (limits.watermark) {
      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#9ca3af")
        .text("Created with PayPing", 44, 760, { align: "center" });
    }

    doc.end();
  } catch (error) {
    next(error);
  }
}
