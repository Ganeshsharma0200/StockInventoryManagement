export const PLAN_LIMITS = {
  free: {
    invoices: 5,
    customers: 5,
    bulkReminders: 0,
    logo: false,
    export: false,
    watermark: true
  },
  starter: {
    invoices: 30,
    customers: 30,
    bulkReminders: 0,
    logo: false,
    export: false,
    watermark: true
  },
  pro: {
    invoices: 150,
    customers: 150,
    bulkReminders: 20,
    logo: true,
    export: true,
    watermark: false
  },
  business: {
    invoices: Infinity,
    customers: Infinity,
    bulkReminders: Infinity,
    logo: true,
    export: true,
    watermark: false
  }
};

export function getPlanLimit(plan = "free") {
  return PLAN_LIMITS[plan] || PLAN_LIMITS.free;
}

export function isUnlimited(value) {
  return value === Infinity;
}

export function formatLimit(value) {
  return isUnlimited(value) ? "unlimited" : value;
}

export function serializePlanLimit(limit) {
  return Object.fromEntries(
    Object.entries(limit).map(([key, value]) => [key, isUnlimited(value) ? "unlimited" : value])
  );
}
