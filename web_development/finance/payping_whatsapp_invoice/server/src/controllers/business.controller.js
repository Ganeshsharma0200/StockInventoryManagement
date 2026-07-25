import { BusinessProfile } from "../models/BusinessProfile.js";
import { AppError } from "../utils/AppError.js";
import { getPlanLimit } from "../utils/planLimits.js";

export async function getBusiness(req, res, next) {
  try {
    const profile = await BusinessProfile.findOne({ userId: req.user._id });
    res.json({ profile });
  } catch (error) {
    next(error);
  }
}

export async function upsertBusiness(req, res, next) {
  try {
    const allowed = ["businessName", "ownerName", "email", "phone", "address", "upiId", "paymentLink"];
    const payload = Object.fromEntries(
      allowed
        .filter((field) => req.body[field] !== undefined)
        .map((field) => [field, req.body[field]])
    );

    if (!payload.businessName) {
      const existing = await BusinessProfile.findOne({ userId: req.user._id });
      if (!existing) throw new AppError("Business name is required", 400);
    }

    const profile = await BusinessProfile.findOneAndUpdate(
      { userId: req.user._id },
      { $set: payload },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.json({ profile });
  } catch (error) {
    next(error);
  }
}

export async function uploadBusinessLogo(req, res, next) {
  try {
    const limits = getPlanLimit(req.user.plan);
    if (!limits.logo) {
      throw new AppError("Logo upload is available on Pro and Business plans", 402);
    }

    if (!req.file) {
      throw new AppError("Logo file is required", 400);
    }

    const logoUrl = `/uploads/${req.file.filename}`;
    const profile = await BusinessProfile.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { logoUrl } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.json({ profile });
  } catch (error) {
    next(error);
  }
}
