export const getAllOrders = async () => {
  const res = await fetch('/api/orders');
  const data = await res.json();
  if (Array.isArray(data)) return data;
  return data?.orders || [];
};
  
