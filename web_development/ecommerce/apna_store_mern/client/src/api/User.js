export const getAllUsers = async () => {
  const res = await fetch('/api/users');
  const data = await res.json();
  if (Array.isArray(data)) return data;
  return data?.users || [];
};
  
