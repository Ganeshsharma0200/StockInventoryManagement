import { Customer } from "../models/Customer.js";
import { Invoice } from "../models/Invoice.js";
import { AppError } from "../utils/AppError.js";

function customerPayload(body) {
  return {
    name: body.name,
    phone: body.phone,
    email: body.email || "",
    address: body.address || "",
    notes: body.notes || ""
  };
}

export async function listCustomers(req, res, next) {
  try {
    const customers = await Customer.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ customers });
  } catch (error) {
    next(error);
  }
}

export async function createCustomer(req, res, next) {
  try {
    if (!req.body.name || !req.body.phone) {
      throw new AppError("Customer name and phone are required", 400);
    }

    const customer = await Customer.create({
      userId: req.user._id,
      ...customerPayload(req.body)
    });

    res.status(201).json({ customer });
  } catch (error) {
    next(error);
  }
}

export async function getCustomer(req, res, next) {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, userId: req.user._id });
    if (!customer) throw new AppError("Customer not found", 404);

    const invoices = await Invoice.find({ userId: req.user._id, customerId: customer._id }).sort({
      invoiceDate: -1
    });

    res.json({ customer, invoices });
  } catch (error) {
    next(error);
  }
}

export async function updateCustomer(req, res, next) {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: customerPayload(req.body) },
      { new: true, runValidators: true }
    );

    if (!customer) throw new AppError("Customer not found", 404);

    res.json({ customer });
  } catch (error) {
    next(error);
  }
}

export async function deleteCustomer(req, res, next) {
  try {
    const invoiceCount = await Invoice.countDocuments({
      userId: req.user._id,
      customerId: req.params.id
    });

    if (invoiceCount > 0) {
      throw new AppError("Delete this customer's invoices before deleting the customer", 409);
    }

    const customer = await Customer.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!customer) throw new AppError("Customer not found", 404);

    res.json({ message: "Customer deleted" });
  } catch (error) {
    next(error);
  }
}
