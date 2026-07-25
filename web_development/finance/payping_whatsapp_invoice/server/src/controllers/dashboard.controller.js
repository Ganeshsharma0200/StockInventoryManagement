import { Customer } from "../models/Customer.js";
import { Invoice } from "../models/Invoice.js";
import { endOfMonth, startOfMonth } from "../utils/dates.js";
import { getPlanLimit, serializePlanLimit } from "../utils/planLimits.js";

export async function getDashboardStats(req, res, next) {
  try {
    const invoices = await Invoice.find({ userId: req.user._id });
    const customersUsed = await Customer.countDocuments({ userId: req.user._id });
    const monthStart = startOfMonth();
    const monthEnd = endOfMonth();

    const stats = invoices.reduce(
      (acc, invoice) => {
        acc.totalInvoices += 1;
        if (invoice.status === "paid") acc.totalPaidAmount += invoice.totalAmount;
        if (invoice.status !== "paid") acc.totalPendingAmount += invoice.totalAmount;
        if (invoice.status === "overdue" || (invoice.status !== "paid" && new Date(invoice.dueDate) < new Date())) {
          acc.overdueInvoices += 1;
        }
        if (
          invoice.status === "paid" &&
          invoice.paidDate &&
          invoice.paidDate >= monthStart &&
          invoice.paidDate < monthEnd
        ) {
          acc.thisMonthRevenue += invoice.totalAmount;
        }
        if (invoice.createdAt >= monthStart && invoice.createdAt < monthEnd) {
          acc.invoicesUsed += 1;
        }
        return acc;
      },
      {
        totalInvoices: 0,
        totalPaidAmount: 0,
        totalPendingAmount: 0,
        overdueInvoices: 0,
        thisMonthRevenue: 0,
        invoicesUsed: 0
      }
    );

    res.json({
      stats,
      usage: {
        invoicesUsed: stats.invoicesUsed,
        customersUsed,
        limits: serializePlanLimit(getPlanLimit(req.user.plan))
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function recentInvoices(req, res, next) {
  try {
    const invoices = await Invoice.find({ userId: req.user._id })
      .populate("customerId")
      .sort({ createdAt: -1 })
      .limit(8);
    res.json({ invoices });
  } catch (error) {
    next(error);
  }
}

export async function overdueInvoices(req, res, next) {
  try {
    const invoices = await Invoice.find({
      userId: req.user._id,
      status: { $ne: "paid" },
      dueDate: { $lt: new Date() }
    })
      .populate("customerId")
      .sort({ dueDate: 1 });
    res.json({ invoices });
  } catch (error) {
    next(error);
  }
}
