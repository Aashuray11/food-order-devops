const BASE_URL = "http://localhost:5000";

export async function signupCustomer(name, password) {
  const response = await fetch(`${BASE_URL}/customers/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, password })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to signup customer");
  }

  return response.json();
}

export async function loginCustomer(name, password) {
  const response = await fetch(`${BASE_URL}/customers/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, password })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to login customer");
  }

  return response.json();
}

export async function getCustomerOrders(customerId) {
  const response = await fetch(`${BASE_URL}/customers/${customerId}/orders`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to fetch customer orders");
  }

  return response.json();
}

// Food APIs
export async function getFoods() {
  const response = await fetch(`${BASE_URL}/foods`);
  return response.json();
}

export async function addFood(foodData) {
  const response = await fetch(`${BASE_URL}/foods`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(foodData)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to add food");
  }

  return response.json();
}

export async function updateFood(foodId, foodData) {
  const response = await fetch(`${BASE_URL}/foods/${foodId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(foodData)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update food");
  }

  return response.json();
}

export async function deleteFood(foodId) {
  const response = await fetch(`${BASE_URL}/foods/${foodId}`, {
    method: "DELETE"
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to delete food");
  }

  return response.json();
}

// Order APIs
export async function getOrders() {
  const response = await fetch(`${BASE_URL}/orders`);
  return response.json();
}

export async function placeOrder(orderData) {
  const response = await fetch(`${BASE_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(orderData)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to place order");
  }

  return response.json();
}

export async function placeBulkOrder(orderData) {
  const response = await fetch(`${BASE_URL}/orders/bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(orderData)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to place bulk order");
  }

  return response.json();
}

export async function updateOrderStatus(orderId, status) {
  const response = await fetch(`${BASE_URL}/orders/${orderId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update order status");
  }

  return response.json();
}

export async function deleteOrder(orderId) {
  const response = await fetch(`${BASE_URL}/orders/${orderId}`, {
    method: "DELETE"
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to delete order");
  }

  return response.json();
}
