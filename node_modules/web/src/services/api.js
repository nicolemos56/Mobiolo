export async function getActiveProduct() {
  const response = await fetch('http://localhost:3000/api/product/active');
  if (!response.ok) {
    throw new Error('Erro ao carregar produto da montra');
  }
  return response.json();
}

export async function buyProduct(productId) {
  const response = await fetch(`http://localhost:3000/api/product/${productId}/buy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  return response.json();
}