import { Router } from "express";
import {
  createCustomer,
  deleteCustomer,
  getCustomer,
  listCustomers,
  updateCustomer
} from "../controllers/customer.controller.js";
import { protect } from "../middleware/auth.js";
import { enforceCustomerLimit } from "../middleware/limits.js";

export const customerRouter = Router();

customerRouter.use(protect);
customerRouter.get("/", listCustomers);
customerRouter.post("/", enforceCustomerLimit, createCustomer);
customerRouter.get("/:id", getCustomer);
customerRouter.put("/:id", updateCustomer);
customerRouter.delete("/:id", deleteCustomer);
