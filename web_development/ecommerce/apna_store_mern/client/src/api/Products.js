const normalizeProducts = (data) => {
  if (Array.isArray(data)) return data;
  return data?.products || [];
};

export const getAllProducts = async () => {
  const res = await fetch('/api/products');
  const data = await res.json();
  return normalizeProducts(data);
};

// Get one product
export const getProductById = async (id) => {
  const res = await fetch(`/api/products/${id}`);
  return await res.json();
};

export const createProduct = async (product) => {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  });
  return await res.json();
};
  
// Update product
export const updateProduct = async (id, product) => {
  const res = await fetch(`/api/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product),
  });
  return await res.json();
};

export const deleteProduct = async (id) => {
  const res = await fetch(`/api/products/${id}`, {
    method: 'DELETE',
  });
  return await res.json();
};
  
