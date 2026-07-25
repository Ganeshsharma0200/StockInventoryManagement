import { Customer } from "../models/Customer.js";
import { Invoice } from "../models/Invoice.js";
import { AppError } from "../utils/AppError.js";
import { endOfMonth, startOfMonth } from "../utils/dates.js";
import { formatLimit, getPlanLimit, isUnlimited } from "../utils/planLimits.js";

export async function enforceCustomerLimit(req, _res, next) {
  const limits = getPlanLimit(req.user.plan);
  if (isUnlimited(limits.customers)) return next();

  const count = await Customer.countDocuments({ userId: req.user._id });
  if (count >= limits.customers) {
    next(
      new AppError(
        `You have used your ${formatLimit(limits.customers)} ${req.user.plan} customers. Upgrade to create more customers.`,
        402
      )
    );
    return;
  }

  next();
}

export async function enforceInvoiceLimit(req, _res, next) {
  const limits = getPlanLimit(req.user.plan);
  if (isUnlimited(limits.invoices)) return next();

  const count = await Invoice.countDocuments({
    userId: req.user._id,
    createdAt: {
      $gte: startOfMonth(),
      $lt: endOfMonth()
    }
  });

  if (count >= limits.invoices) {
    next(
      new AppError(
        `You have used your ${formatLimit(limits.invoices)} ${req.user.plan} invoices. Upgrade to Starter for ₹99/month to create 30 invoices.`,
        402
      )
    );
    return;
  }

  next();
}
