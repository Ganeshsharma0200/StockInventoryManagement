import { Customer } from "../models/Customer.js";
import { Invoice } from "../models/Invoice.js";
import { Subscription } from "../models/Subscription.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export async function listUsers(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    const rows = await Promise.all(
      users.map(async (user) => ({
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        plan: user.plan,
        disabled: user.disabled,
        createdAt: user.createdAt,
        invoicesCount: await Invoice.countDocuments({ userId: user._id }),
        customersCount: await Customer.countDocuments({ userId: user._id })
      }))
    );

    res.json({ users: rows });
  } catch (error) {
    next(error);
  }
}

export async function updateUserPlan(req, res, next) {
  try {
    const { plan, disabled } = req.body;
    const update = {};
    if (plan) {
      if (!["free", "starter", "pro", "business"].includes(plan)) {
        throw new AppError("Invalid plan", 400);
      }
      update.plan = plan;
      update.planStartDate = new Date();
      update.planEndDate = null;
    }
    if (disabled !== undefined) update.disabled = Boolean(disabled);

    const user = await User.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!user) throw new AppError("User not found", 404);

    if (plan) {
      await Subscription.create({
        userId: user._id,
        plan,
        amount: { free: 0, starter: 99, pro: 299, business: 599 }[plan],
        status: "active",
        startDate: new Date()
      });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
}

export async function adminStats(_req, res, next) {
  try {
    const [users, invoices, paidInvoices] = await Promise.all([
      User.countDocuments(),
      Invoice.countDocuments(),
      Invoice.find({ status: "paid" })
    ]);

    res.json({
      stats: {
        users,
        invoices,
        revenueTracked: paidInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0),
        paidInvoices: paidInvoices.length
      }
    });
  } catch (error) {
    next(error);
  }
}
