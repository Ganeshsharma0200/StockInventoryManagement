import { Invoice } from "../models/Invoice.js";
import { AppError } from "../utils/AppError.js";
import { endOfMonth, startOfMonth } from "../utils/dates.js";
import { getPlanLimit } from "../utils/planLimits.js";
import { toCsv } from "../utils/csv.js";

function monthWindow(query) {
  const year = Number(query.year) || new Date().getFullYear();
  const month = Number(query.month) ? Number(query.month) - 1 : new Date().getMonth();
  const base = new Date(year, month, 1);
  return {
    start: startOfMonth(base),
    end: endOfMonth(base)
  };
}

export async function monthlyReport(req, res, next) {
  try {
    if (req.user.plan === "free") {
      throw new AppError("Reports are available on Starter, Pro, and Business plans", 402);
    }

    const { start, end } = monthWindow(req.query);
    const invoices = await Invoice.find({
      userId: req.user._id,
      invoiceDate: { $gte: start, $lt: end }
    }).populate("customerId");

    const summary = invoices.reduce(
      (acc, invoice) => {
        acc.total += invoice.totalAmount;
        if (invoice.status === "paid") acc.paid += invoice.totalAmount;
        if (invoice.status !== "paid") acc.pending += invoice.totalAmount;
        if (invoice.status === "overdue" || (invoice.status !== "paid" && new Date(invoice.dueDate) < new Date())) {
          acc.overdue += invoice.totalAmount;
        }
        return acc;
      },
      { total: 0, paid: 0, pending: 0, overdue: 0 }
    );

    res.json({ summary, invoices });
  } catch (error) {
    next(error);
  }
}

export async function exportCsv(req, res, next) {
  try {
    const limits = getPlanLimit(req.user.plan);
    if (!limits.export) {
      throw new AppError("CSV export is available on Pro and Business plans", 402);
    }

    const { start, end } = monthWindow(req.query);
    const invoices = await Invoice.find({
      userId: req.user._id,
      invoiceDate: { $gte: start, $lt: end }
    }).populate("customerId");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=payping-report.csv");
    res.send(toCsv(invoices));
  } catch (error) {
    next(error);
  }
}
