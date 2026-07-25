import { Router } from "express";
import {
  createInvoice,
  deleteInvoice,
  downloadInvoicePdf,
  getInvoice,
  getWhatsAppMessage,
  listInvoices,
  updateInvoice,
  updateInvoiceStatus
} from "../controllers/invoice.controller.js";
import { protect } from "../middleware/auth.js";
import { enforceInvoiceLimit } from "../middleware/limits.js";

export const invoiceRouter = Router();

invoiceRouter.use(protect);
invoiceRouter.get("/", listInvoices);
invoiceRouter.post("/", enforceInvoiceLimit, createInvoice);
invoiceRouter.get("/:id", getInvoice);
invoiceRouter.put("/:id", updateInvoice);
invoiceRouter.delete("/:id", deleteInvoice);
invoiceRouter.patch("/:id/status", updateInvoiceStatus);
invoiceRouter.get("/:id/pdf", downloadInvoicePdf);
invoiceRouter.get("/:id/whatsapp-message", getWhatsAppMessage);
