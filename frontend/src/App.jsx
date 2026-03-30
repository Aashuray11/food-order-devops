import { useEffect, useMemo, useState } from "react";
import {
  addFood,
  deleteFood,
  deleteOrder,
  getCustomerOrders,
  getFoods,
  getOrders,
  signupCustomer,
  loginCustomer,
  placeBulkOrder,
  updateFood,
  updateOrderStatus
} from "./api";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1600&q=80";
const DEFAULT_CATEGORIES = ["All", "Vegan", "Italian", "Fast Food", "North Indian", "South Indian", "Chinese", "Other"];
const DIETARY_FILTERS = ["All", "Vegan", "Vegetarian", "Gluten-Free", "High-Protein", "Dairy-Free", "Spicy"];
const ORDER_STATUS_STAGES = ["pending", "confirmed", "cooking", "out-for-delivery", "delivered"];
const CUSTOMER_STORAGE_KEY = "food-dashboard-customer";
const CART_STORAGE_PREFIX = "food-dashboard-cart";
const ADMIN_SESSION_STORAGE_KEY = "food-dashboard-admin-session";
const FIXED_ADMIN_USERNAME = "admin";
const FIXED_ADMIN_PASSWORD = "123456";

function createEmptyFoodForm() {
  return {
    name: "",
    price: "",
    category: "Italian",
    description: "",
    imageUrl: "",
    dietaryTags: "",
    bestSeller: false
  };
}

function formatCurrency(value) {
  return `Rs. ${Number(value || 0).toFixed(0)}`;
}

function getRating(food) {
  if (typeof food.averageRating === "number" && Number.isFinite(food.averageRating)) {
    return food.averageRating;
  }

  if (Array.isArray(food.ratings) && food.ratings.length > 0) {
    const total = food.ratings.reduce((sum, item) => sum + Number(item.value || 0), 0);
    return total / food.ratings.length;
  }

  return 4.6;
}

function getRatingCount(food) {
  if (typeof food.ratingCount === "number") {
    return food.ratingCount;
  }

  return Array.isArray(food.ratings) ? food.ratings.length : 0;
}

function normalizeTagList(tagsInput) {
  return String(tagsInput || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeCategoryForCompare(category) {
  return String(category || "Other").trim().toLowerCase();
}

function formatStatusLabel(status) {
  return String(status || "pending")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

function isDeliveredStatus(status) {
  return String(status || "").toLowerCase() === "delivered";
}

function buildDishImageUrl(name, category) {
  const dishName = String(name || "dish").trim().toLowerCase();
  const dishCategory = String(category || "food").trim().toLowerCase();
  const query = `${dishName} ${dishCategory} food dish`;
  const signature = Array.from(query).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 1000;
  return `https://source.unsplash.com/900x700/?${encodeURIComponent(query)}&sig=${signature || 1}`;
}

function resolveImageUrl(imageUrl, foodName, category) {
  const value = String(imageUrl || "").trim();

  if (!value) {
    return buildDishImageUrl(foodName, category);
  }

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:") ||
    value.startsWith("blob:") ||
    value.startsWith("/")
  ) {
    return value;
  }

  if (value.startsWith("//")) {
    return `https:${value}`;
  }

  return `https://${value}`;
}

function handleImageFallback(event) {
  const fallbackMode = event.currentTarget.dataset.fallbackMode;
  if (fallbackMode !== "final") {
    const dishName = event.currentTarget.dataset.dishName;
    const dishCategory = event.currentTarget.dataset.dishCategory;
    event.currentTarget.dataset.fallbackMode = "final";
    event.currentTarget.src = buildDishImageUrl(dishName, dishCategory);
    return;
  }

  if (event.currentTarget.src !== FALLBACK_IMAGE) {
    event.currentTarget.src = FALLBACK_IMAGE;
  }
}

function App() {
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeRole, setActiveRole] = useState("customer");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [dietaryFilter, setDietaryFilter] = useState("All");

  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);

  const [customerNameInput, setCustomerNameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [loggedInCustomer, setLoggedInCustomer] = useState(null);
  const [loggedInAdmin, setLoggedInAdmin] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [authRole, setAuthRole] = useState("customer");
  const [authMode, setAuthMode] = useState("login");
  const [addressForm, setAddressForm] = useState({
    line1: "",
    city: "",
    pincode: ""
  });
  const [paymentForm, setPaymentForm] = useState({
    method: "Card",
    cardLast4: ""
  });
  const [confirmationData, setConfirmationData] = useState(null);

  const [addFoodForm, setAddFoodForm] = useState(createEmptyFoodForm);
  const [editFoodForm, setEditFoodForm] = useState(createEmptyFoodForm);
  const [editingFoodId, setEditingFoodId] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  function resetAddFoodForm() {
    setAddFoodForm(createEmptyFoodForm());
  }

  function closeEditModal() {
    setIsEditModalOpen(false);
    setEditFoodForm(createEmptyFoodForm());
    setEditingFoodId("");
  }

  async function loadData() {
    try {
      setLoading(true);
      const [foodsData, ordersData] = await Promise.all([getFoods(), getOrders()]);
      setFoods(Array.isArray(foodsData) ? foodsData : []);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (error) {
      setErrorMessage("Unable to load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  async function loadCustomerOrders(customerId) {
    if (!customerId) {
      setCustomerOrders([]);
      return;
    }

    try {
      const data = await getCustomerOrders(customerId);
      setCustomerOrders(Array.isArray(data) ? data : []);
    } catch {
      setCustomerOrders([]);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const savedCustomer = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!savedCustomer) {
      return;
    }

    try {
      const parsedCustomer = JSON.parse(savedCustomer);
      if (parsedCustomer && parsedCustomer.id && parsedCustomer.name) {
        setLoggedInCustomer(parsedCustomer);
        setCustomerNameInput(parsedCustomer.name);

        const savedCart = localStorage.getItem(`${CART_STORAGE_PREFIX}-${parsedCustomer.id}`);
        if (savedCart) {
          try {
            const parsedCart = JSON.parse(savedCart);
            if (Array.isArray(parsedCart)) {
              setCartItems(parsedCart);
            }
          } catch {
            localStorage.removeItem(`${CART_STORAGE_PREFIX}-${parsedCustomer.id}`);
          }
        }
      }
    } catch {
      localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (!loggedInCustomer) {
      localStorage.removeItem(CUSTOMER_STORAGE_KEY);
      return;
    }

    localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(loggedInCustomer));
  }, [loggedInCustomer]);

  useEffect(() => {
    const savedAdmin = localStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!savedAdmin) {
      return;
    }

    try {
      const parsedAdmin = JSON.parse(savedAdmin);
      if (parsedAdmin && parsedAdmin.name) {
        setLoggedInAdmin(parsedAdmin);
      }
    } catch {
      localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (!loggedInAdmin) {
      localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
      return;
    }

    localStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(loggedInAdmin));
  }, [loggedInAdmin]);

  useEffect(() => {
    if (!loggedInCustomer?.id) {
      return;
    }

    loadCustomerOrders(loggedInCustomer.id);
  }, [loggedInCustomer]);

  useEffect(() => {
    if (!loggedInCustomer?.id) {
      return;
    }

    const timer = setInterval(() => {
      loadCustomerOrders(loggedInCustomer.id);
    }, 10000);

    return () => clearInterval(timer);
  }, [loggedInCustomer]);

  useEffect(() => {
    if (!loggedInCustomer?.id) {
      return;
    }

    localStorage.setItem(`${CART_STORAGE_PREFIX}-${loggedInCustomer.id}`, JSON.stringify(cartItems));
  }, [cartItems, loggedInCustomer]);

  function showSuccess(message) {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(""), 2600);
  }

  const categoryOptions = useMemo(() => {
    const dynamic = foods.map((food) => food.category).filter(Boolean);
    return Array.from(new Set([...DEFAULT_CATEGORIES, ...dynamic]));
  }, [foods]);

  const filteredFoods = useMemo(() => {
    return foods.filter((food) => {
      const categoryMatch =
        selectedCategory === "All" ||
        normalizeCategoryForCompare(food.category) === normalizeCategoryForCompare(selectedCategory);
      const text = `${food.name || ""} ${food.description || ""}`.toLowerCase();
      const queryMatch = !searchTerm.trim() || text.includes(searchTerm.trim().toLowerCase());
      const tags = Array.isArray(food.dietaryTags) ? food.dietaryTags : [];
      const dietaryMatch = dietaryFilter === "All" || tags.includes(dietaryFilter);
      return categoryMatch && queryMatch && dietaryMatch;
    });
  }, [foods, selectedCategory, searchTerm, dietaryFilter]);

  const popularFoods = useMemo(() => {
    return [...filteredFoods]
      .sort((a, b) => {
        if (Boolean(b.bestSeller) !== Boolean(a.bestSeller)) {
          return b.bestSeller ? 1 : -1;
        }

        return getRating(b) - getRating(a);
      });
  }, [filteredFoods]);

  const cartTotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cartItems]);

  function handleQuickAdd(food) {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.foodId === food.id);
      if (existing) {
        return prev.map((item) =>
          item.foodId === food.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [
        ...prev,
        {
          foodId: food.id,
          name: food.name,
          price: Number(food.price || 0),
          quantity: 1,
          imageUrl: resolveImageUrl(food.imageUrl, food.name, food.category)
        }
      ];
    });

    setIsCartOpen(true);
    showSuccess(`${food.name} added to cart`);
  }

  function handleRemoveCartItem(foodId) {
    setCartItems((prev) => prev.filter((item) => item.foodId !== foodId));
  }

  function handleQtyChange(foodId, direction) {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.foodId !== foodId) {
            return item;
          }

          const nextQuantity = direction === "inc" ? item.quantity + 1 : item.quantity - 1;
          return { ...item, quantity: nextQuantity };
        })
        .filter((item) => item.quantity > 0)
    );
  }

  function moveToStep(step) {
    if (step < 1 || step > 4) {
      return;
    }

    setCheckoutStep(step);
  }

  function openAuthModal(role, mode) {
    setAuthRole(role);
    setAuthMode(role === "admin" ? "login" : mode);
    setPasswordInput("");
    setConfirmPasswordInput("");
    setErrorMessage("");
    if (role === "customer" && loggedInCustomer?.name) {
      setCustomerNameInput(loggedInCustomer.name);
    }
    if (role === "admin" && loggedInAdmin?.name) {
      setCustomerNameInput(loggedInAdmin.name);
    }
    setIsAuthModalOpen(true);
  }

  function closeAuthModal() {
    setIsAuthModalOpen(false);
    setPasswordInput("");
    setConfirmPasswordInput("");
  }

  async function handleCustomerLogin() {
    const cleanName = customerNameInput.trim();
    if (!cleanName) {
      setErrorMessage("Please enter your name");
      return;
    }

    if (!passwordInput || passwordInput.trim().length < 6) {
      setErrorMessage("Please enter a valid password (minimum 6 characters)");
      return;
    }

    setErrorMessage("");

    try {
      const customer = await loginCustomer(cleanName, passwordInput);
      setLoggedInCustomer(customer);
      setCustomerNameInput(customer.name);
      setPasswordInput("");
      setConfirmPasswordInput("");

      const savedCart = localStorage.getItem(`${CART_STORAGE_PREFIX}-${customer.id}`);
      if (savedCart) {
        try {
          const parsedCart = JSON.parse(savedCart);
          setCartItems(Array.isArray(parsedCart) ? parsedCart : []);
        } catch {
          setCartItems([]);
          localStorage.removeItem(`${CART_STORAGE_PREFIX}-${customer.id}`);
        }
      } else {
        setCartItems([]);
      }

      await loadCustomerOrders(customer.id);
      showSuccess("Login successful");
      closeAuthModal();
    } catch (error) {
      setErrorMessage(error.message || "Unable to login");
    }
  }

  async function handleCustomerSignup() {
    const cleanName = customerNameInput.trim();
    if (!cleanName) {
      setErrorMessage("Please enter your name");
      return;
    }

    if (!passwordInput || passwordInput.trim().length < 6) {
      setErrorMessage("Password must be at least 6 characters");
      return;
    }

    if (passwordInput !== confirmPasswordInput) {
      setErrorMessage("Password and confirm password do not match");
      return;
    }

    setErrorMessage("");

    try {
      const customer = await signupCustomer(cleanName, passwordInput);
      setLoggedInCustomer(customer);
      setCustomerNameInput(customer.name);
      setPasswordInput("");
      setConfirmPasswordInput("");
      setCartItems([]);
      await loadCustomerOrders(customer.id);
      showSuccess("Account created successfully");
      closeAuthModal();
    } catch (error) {
      setErrorMessage(error.message || "Unable to create account");
    }
  }

  async function handleAdminLogin() {
    const cleanName = customerNameInput.trim();
    if (!cleanName) {
      setErrorMessage("Please enter admin name");
      return;
    }

    if (!passwordInput || passwordInput.trim().length < 6) {
      setErrorMessage("Please enter a valid password (minimum 6 characters)");
      return;
    }

    if (cleanName !== FIXED_ADMIN_USERNAME || passwordInput !== FIXED_ADMIN_PASSWORD) {
      setErrorMessage("Invalid admin credentials");
      return;
    }

    setLoggedInAdmin({ name: FIXED_ADMIN_USERNAME });
    showSuccess("Admin login successful");
    closeAuthModal();
  }

  function handleModalSubmit() {
    setErrorMessage("");

    if (authRole === "customer") {
      if (authMode === "signup") {
        handleCustomerSignup();
        return;
      }

      handleCustomerLogin();
      return;
    }

    handleAdminLogin();
  }

  function handleCustomerLogout() {
    setLoggedInCustomer(null);
    setCustomerOrders([]);
    setCartItems([]);
    setCheckoutStep(1);
    setConfirmationData(null);
    setCustomerNameInput("");
    setPasswordInput("");
    setConfirmPasswordInput("");
    localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    showSuccess("Logged out successfully");
  }

  function handleAdminLogout() {
    setLoggedInAdmin(null);
    localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    showSuccess("Admin logged out successfully");
  }

  async function handlePlaceOrder() {
    setErrorMessage("");

    if (cartItems.length === 0) {
      setErrorMessage("Your cart is empty");
      return;
    }

    if (!loggedInCustomer?.id) {
      setErrorMessage("Please login to place order");
      return;
    }

    if (!addressForm.line1 || !addressForm.city || !addressForm.pincode) {
      setErrorMessage("Please complete address details");
      return;
    }

    if (!paymentForm.method || (paymentForm.method === "Card" && paymentForm.cardLast4.trim().length !== 4)) {
      setErrorMessage("Enter a valid payment option");
      return;
    }

    try {
      const customer = loggedInCustomer;

      const checkoutItems = [...cartItems];
      const response = await placeBulkOrder({
        customerId: customer.id,
        customerName: customer.name,
        items: checkoutItems.map((item) => ({ foodId: item.foodId, quantity: item.quantity }))
      });

      const invoiceSeed = response.orders?.[0]?.id || Date.now().toString();
      setConfirmationData({
        invoiceNumber: `INV-${invoiceSeed.slice(-6).toUpperCase()}`,
        customerName: customer.name,
        totalAmount: cartTotal,
        orderCount: response.count || checkoutItems.length,
        status: response.orders?.[0]?.status || "pending",
        orderedItems: checkoutItems,
        placedAt: new Date().toLocaleString(),
        address: `${addressForm.line1}, ${addressForm.city} - ${addressForm.pincode}`,
        payment: paymentForm.method
      });

      setCartItems([]);
      setCheckoutStep(4);
      await loadCustomerOrders(customer.id);
      await loadData();
      showSuccess("Order placed successfully");
    } catch (error) {
      setErrorMessage(error.message || "Checkout failed");
    }
  }

  async function handleFoodSubmit(event, mode = "add") {
    event.preventDefault();
    setErrorMessage("");
    const isEditing = mode === "edit" && Boolean(editingFoodId);
    const sourceForm = isEditing ? editFoodForm : addFoodForm;

    try {
      const payload = {
        name: sourceForm.name,
        price: Number(sourceForm.price),
        category: sourceForm.category,
        description: sourceForm.description,
        imageUrl: String(sourceForm.imageUrl || "").trim() || buildDishImageUrl(sourceForm.name, sourceForm.category),
        dietaryTags: normalizeTagList(sourceForm.dietaryTags),
        bestSeller: sourceForm.bestSeller
      };

      if (isEditing) {
        await updateFood(editingFoodId, payload);
      } else {
        await addFood(payload);
      }

      if (isEditing) {
        closeEditModal();
      } else {
        resetAddFoodForm();
      }

      await loadData();
      showSuccess(isEditing ? "Menu item updated" : "Menu item added");
    } catch (error) {
      setErrorMessage(error.message || (isEditing ? "Failed to update food" : "Failed to add food"));
    }
  }

  function handleStartEditFood(food) {
    setEditingFoodId(food.id);
    setEditFoodForm({
      name: food.name || "",
      price: String(food.price || ""),
      category: food.category || "Italian",
      description: food.description || "",
      imageUrl: food.imageUrl || "",
      dietaryTags: Array.isArray(food.dietaryTags) ? food.dietaryTags.join(", ") : "",
      bestSeller: Boolean(food.bestSeller)
    });
    setIsEditModalOpen(true);
  }

  async function handleDeleteFood(foodId) {
    setErrorMessage("");

    try {
      await deleteFood(foodId);
      await loadData();
      showSuccess("Food item deleted");
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete food");
    }
  }

  async function handleDeleteOrder(orderId) {
    setErrorMessage("");

    try {
      await deleteOrder(orderId);
      await loadData();
      showSuccess("Order deleted");
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete order");
    }
  }

  async function handleUpdateOrderStatus(orderId, status) {
    setErrorMessage("");

    try {
      await updateOrderStatus(orderId, status);
      await loadData();
      showSuccess(`Order moved to ${formatStatusLabel(status)}`);
    } catch (error) {
      setErrorMessage(error.message || "Failed to update order status");
    }
  }

  const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalPrice || 0), 0);

  const statusIndex = ORDER_STATUS_STAGES.indexOf((confirmationData?.status || "pending").toLowerCase());
  const activeSessionName = activeRole === "admin" ? loggedInAdmin?.name : loggedInCustomer?.name;
  const deliveredOrdersCount = customerOrders.filter((order) => isDeliveredStatus(order.status)).length;
  const notDeliveredOrdersCount = customerOrders.length - deliveredOrdersCount;

  return (
    <div className="app-root">
      <div className="top-strip" />
      <div className="dashboard-wrap">
        <header className="main-header">
          <div>
            <p className="kicker">Premium Food Delivery</p>
            <h1>Professional Ordering Dashboard</h1>
            <p className="subtitle">
              Discovery, quick selection, live cart validation, and a smooth multi-step checkout built for speed.
            </p>
          </div>

          <div className="role-toggle" role="tablist" aria-label="Panel switch">
            <button
              type="button"
              className={activeRole === "customer" ? "active" : ""}
              onClick={() => setActiveRole("customer")}
            >
              Customer
            </button>
            <button
              type="button"
              className={activeRole === "admin" ? "active" : ""}
              onClick={() => setActiveRole("admin")}
            >
              Admin
            </button>
          </div>

          <div className="header-auth-inline">
            <button
              type="button"
              className="auth-logo-btn ghost"
              onClick={() => openAuthModal(activeRole, "login")}
            >
              <span className="auth-logo">FD</span>
              <span>Profile</span>
            </button>

            {activeRole === "admin" ? (
              loggedInAdmin ? (
                <button type="button" className="auth-action-btn danger" onClick={handleAdminLogout}>
                  Logout
                </button>
              ) : (
                <>
                  <button type="button" className="auth-action-btn secondary" onClick={() => openAuthModal("admin", "login")}>
                    Login
                  </button>
                </>
              )
            ) : loggedInCustomer ? (
              <>
                <button type="button" className="orders-top-btn" onClick={() => setIsOrdersModalOpen(true)}>
                  My Orders
                  <span>{customerOrders.length}</span>
                </button>
                <button type="button" className="auth-action-btn danger" onClick={handleCustomerLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <button type="button" className="auth-action-btn secondary" onClick={() => openAuthModal("customer", "login")}>
                  Login
                </button>
                <button type="button" className="auth-action-btn" onClick={() => openAuthModal("customer", "signup")}>
                  Signup
                </button>
              </>
            )}
          </div>
        </header>

        {errorMessage && <p className="alert alert-error">{errorMessage}</p>}
        {successMessage && <p className="alert alert-success">{successMessage}</p>}

        {loading ? (
          <section className="panel loading-panel">Loading dashboard...</section>
        ) : activeRole === "admin" ? (
          !loggedInAdmin ? (
            <section className="panel admin-auth-panel">
              <h2>Admin login required</h2>
              <p>Login with admin credentials to manage orders and menu.</p>
              <div className="admin-auth-panel-actions">
                <button type="button" className="secondary" onClick={() => openAuthModal("admin", "login")}>
                  Admin Login
                </button>
              </div>
            </section>
          ) : (
          <section className="admin-layout">
            <article className="panel">
              <div className="panel-head">
                <h2>Add Menu Item</h2>
                <span>Schema-ready fields</span>
              </div>

              <form onSubmit={(event) => handleFoodSubmit(event, "add")} className="admin-form">
                <input
                  type="text"
                  placeholder="Food name"
                  value={addFoodForm.name}
                  onChange={(event) => setAddFoodForm({ ...addFoodForm, name: event.target.value })}
                  required
                />
                <input
                  type="number"
                  min="1"
                  placeholder="Price"
                  value={addFoodForm.price}
                  onChange={(event) => setAddFoodForm({ ...addFoodForm, price: event.target.value })}
                  required
                />
                <select
                  value={addFoodForm.category}
                  onChange={(event) => setAddFoodForm({ ...addFoodForm, category: event.target.value })}
                >
                  {categoryOptions.filter((item) => item !== "All").map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Image URL (optional, auto by dish if empty)"
                  value={addFoodForm.imageUrl}
                  onChange={(event) => setAddFoodForm({ ...addFoodForm, imageUrl: event.target.value })}
                />
                <input
                  type="text"
                  placeholder="Dietary tags (comma separated)"
                  value={addFoodForm.dietaryTags}
                  onChange={(event) => setAddFoodForm({ ...addFoodForm, dietaryTags: event.target.value })}
                />
                <textarea
                  rows="3"
                  placeholder="Description"
                  value={addFoodForm.description}
                  onChange={(event) => setAddFoodForm({ ...addFoodForm, description: event.target.value })}
                />
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={addFoodForm.bestSeller}
                    onChange={(event) => setAddFoodForm({ ...addFoodForm, bestSeller: event.target.checked })}
                  />
                  Mark as Best Seller
                </label>
                <button type="submit">Add Item</button>
              </form>
            </article>

            <article className="panel">
              <div className="panel-head">
                <h2>Orders Overview</h2>
                <span>
                  {orders.length} orders | {formatCurrency(totalRevenue)} revenue
                </span>
              </div>
              {orders.length === 0 ? (
                <p className="empty-text">No orders yet.</p>
              ) : (
                <ul className="admin-list">
                  {orders.map((order) => (
                    <li key={order.id}>
                      <div>
                        <strong>{order.customerName}</strong>
                        <p>
                          {(order.items || [])
                            .map((item) => `${item.foodName} x ${item.quantity}`)
                            .join(", ") || `${order.foodName} x ${order.quantity}`}
                        </p>
                        <p>
                          {formatCurrency(order.totalPrice)} | Status: {formatStatusLabel(order.status)}
                        </p>
                      </div>
                      <div className="order-actions">
                        {order.status === "pending" && (
                          <button type="button" onClick={() => handleUpdateOrderStatus(order.id, "confirmed")}>
                            Confirm
                          </button>
                        )}
                        {order.status === "confirmed" && (
                          <button type="button" onClick={() => handleUpdateOrderStatus(order.id, "cooking")}>
                            Start Cooking
                          </button>
                        )}
                        {order.status === "cooking" && (
                          <button type="button" onClick={() => handleUpdateOrderStatus(order.id, "out-for-delivery")}>
                            Dispatch
                          </button>
                        )}
                        {order.status === "out-for-delivery" && (
                          <button type="button" onClick={() => handleUpdateOrderStatus(order.id, "delivered")}>
                            Mark Delivered
                          </button>
                        )}
                        {order.status !== "cancelled" && order.status !== "delivered" && (
                          <button
                            type="button"
                            className="danger"
                            onClick={() => handleUpdateOrderStatus(order.id, "cancelled")}
                          >
                            Cancel
                          </button>
                        )}
                        <button className="danger" onClick={() => handleDeleteOrder(order.id)}>
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="panel panel-span">
              <div className="panel-head">
                <h2>Menu Inventory</h2>
                <span>{foods.length} items</span>
              </div>
              {foods.length === 0 ? (
                <p className="empty-text">No menu items yet.</p>
              ) : (
                <ul className="admin-list">
                  {foods.map((food) => (
                    <li key={food.id}>
                      <div>
                        <strong>{food.name}</strong>
                        <p>
                          {formatCurrency(food.price)} | {food.category} | Rating {getRating(food).toFixed(1)}
                        </p>
                      </div>
                      <div className="order-actions">
                        <button type="button" className="secondary" onClick={() => handleStartEditFood(food)}>
                          Edit
                        </button>
                        <button className="danger" onClick={() => handleDeleteFood(food.id)}>
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </section>
          )
        ) : (
          <section className="customer-layout">
            <aside className="sidebar panel">
              <h2>Categories</h2>
              <p className="sidebar-note">Filter menu by cuisine</p>
              <div className="sidebar-list">
                {categoryOptions.map((category) => (
                  <button
                    type="button"
                    key={category}
                    className={selectedCategory === category ? "active" : ""}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </aside>

            <div className="customer-main">
              <article className="hero panel">
                <div className="hero-row">
                  <div>
                    <p className="hero-kicker">Discovery</p>
                    <h2>Find gourmet dishes fast</h2>
                  </div>
                  <div className="hero-stats">
                    <div>
                      <strong>{foods.length}</strong>
                      <span>Dishes</span>
                    </div>
                    <div>
                      <strong>{cartItems.length}</strong>
                      <span>In Cart</span>
                    </div>
                  </div>
                </div>

                <div className="hero-search-row">
                  <input
                    type="text"
                    placeholder="Search by dish name or ingredients"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                  />
                  <button type="button" onClick={() => setSearchTerm("")} className="secondary">
                    Reset
                  </button>
                </div>

                <div className="dietary-pills">
                  {DIETARY_FILTERS.map((tag) => (
                    <button
                      type="button"
                      key={tag}
                      className={dietaryFilter === tag ? "active" : ""}
                      onClick={() => setDietaryFilter(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </article>

              <article className="panel popular-panel">
                <div className="panel-head">
                  <h2>Popular Now</h2>
                  <span>Masonry feed with quick add</span>
                </div>

                {popularFoods.length === 0 ? (
                  <p className="empty-text">No items match these filters.</p>
                ) : (
                  <div className="masonry-grid">
                    {popularFoods.map((food) => {
                      const rating = getRating(food);
                      const ratingCount = getRatingCount(food);

                      return (
                        <article key={food.id} className="food-card">
                          <div className="food-image-wrap">
                            {food.bestSeller && <span className="badge">Best Seller</span>}
                            <img
                              src={resolveImageUrl(food.imageUrl, food.name, food.category)}
                              alt={food.name}
                              data-dish-name={food.name}
                              data-dish-category={food.category}
                              loading="lazy"
                              onError={handleImageFallback}
                            />
                          </div>
                          <div className="food-content">
                            <div className="food-top">
                              <h3>{food.name}</h3>
                              <p>{formatCurrency(food.price)}</p>
                            </div>
                            <p className="meta-line">{food.category || "Other"}</p>
                            <p className="food-desc">{food.description || "Crafted with premium ingredients"}</p>
                            <p className="food-rating">
                              {rating.toFixed(1)} stars {ratingCount > 0 ? `(${ratingCount})` : "(new)"}
                            </p>
                            <button type="button" className="quick-add" onClick={() => handleQuickAdd(food)}>
                              Quick Add
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </article>

            </div>

            <button type="button" className="floating-cart-btn" onClick={() => setIsCartOpen(true)}>
              Add To Cart
              <span>{cartItems.length}</span>
            </button>

            <div className={`cart-backdrop ${isCartOpen ? "show" : ""}`} onClick={() => setIsCartOpen(false)} />

            <aside className={`slide-cart ${isCartOpen ? "open" : ""}`}>
              <div className="cart-head">
                <div>
                  <h2>Your Cart</h2>
                  <p>{cartItems.length} items selected</p>
                </div>
                <button type="button" className="ghost" onClick={() => setIsCartOpen(false)}>
                  Close
                </button>
              </div>

              <div className="checkout-steps">
                {[1, 2, 3, 4].map((step) => (
                  <button
                    key={step}
                    type="button"
                    className={checkoutStep === step ? "active" : ""}
                    onClick={() => moveToStep(step)}
                  >
                    {step}
                  </button>
                ))}
              </div>

              {checkoutStep === 1 && (
                <div className="checkout-pane">
                  <h3>Selection</h3>
                  {cartItems.length === 0 ? (
                    <p className="empty-text">Add items from the menu to start.</p>
                  ) : (
                    <ul className="cart-list">
                      {cartItems.map((item) => (
                        <li key={item.foodId}>
                          <img
                            src={resolveImageUrl(item.imageUrl, item.name, "")}
                            alt={item.name}
                            data-dish-name={item.name}
                            data-dish-category=""
                            loading="lazy"
                            onError={handleImageFallback}
                          />
                          <div>
                            <strong>{item.name}</strong>
                            <p>
                              {formatCurrency(item.price)} x {item.quantity}
                            </p>
                          </div>
                          <div className="qty-actions">
                            <button type="button" onClick={() => handleQtyChange(item.foodId, "dec")}>
                              -
                            </button>
                            <button type="button" onClick={() => handleQtyChange(item.foodId, "inc")}>
                              +
                            </button>
                            <button type="button" className="danger ghost" onClick={() => handleRemoveCartItem(item.foodId)}>
                              x
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  <p className="cart-total">Total: {formatCurrency(cartTotal)}</p>
                  <button type="button" onClick={() => moveToStep(2)} disabled={cartItems.length === 0}>
                    Continue to Address
                  </button>
                </div>
              )}

              {checkoutStep === 2 && (
                <div className="checkout-pane">
                  <h3>Address</h3>
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={loggedInCustomer?.name || customerNameInput}
                    readOnly
                  />
                  <input
                    type="text"
                    placeholder="Address line"
                    value={addressForm.line1}
                    onChange={(event) => setAddressForm({ ...addressForm, line1: event.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={addressForm.city}
                    onChange={(event) => setAddressForm({ ...addressForm, city: event.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="Pincode"
                    value={addressForm.pincode}
                    onChange={(event) => setAddressForm({ ...addressForm, pincode: event.target.value })}
                  />
                  <button type="button" onClick={() => moveToStep(3)}>
                    Continue to Payment
                  </button>
                </div>
              )}

              {checkoutStep === 3 && (
                <div className="checkout-pane">
                  <h3>Payment</h3>
                  <select
                    value={paymentForm.method}
                    onChange={(event) => setPaymentForm({ ...paymentForm, method: event.target.value })}
                  >
                    <option value="Card">Card</option>
                    <option value="UPI">UPI</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                  </select>
                  {paymentForm.method === "Card" && (
                    <input
                      type="text"
                      maxLength="4"
                      placeholder="Last 4 digits"
                      value={paymentForm.cardLast4}
                      onChange={(event) =>
                        setPaymentForm({
                          ...paymentForm,
                          cardLast4: event.target.value.replace(/[^0-9]/g, "")
                        })
                      }
                    />
                  )}
                  <button type="button" onClick={handlePlaceOrder}>
                    Confirm Order
                  </button>
                </div>
              )}

              {checkoutStep === 4 && (
                <div className="checkout-pane confirmation-pane">
                  <h3>Confirmation</h3>
                  {confirmationData ? (
                    <>
                      <p>
                        <strong>{confirmationData.invoiceNumber}</strong>
                      </p>
                      <p>{confirmationData.customerName}</p>
                      <p>{confirmationData.address}</p>
                      <p>{confirmationData.placedAt}</p>
                      <p>
                        {confirmationData.orderCount} items | {formatCurrency(confirmationData.totalAmount)}
                      </p>

                      <div className="status-track">
                        {ORDER_STATUS_STAGES.map((stage, index) => (
                          <div key={stage} className={index <= statusIndex ? "active" : ""}>
                            {stage}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="empty-text">Complete checkout to see your order confirmation.</p>
                  )}
                </div>
              )}
            </aside>
          </section>
        )}
      </div>

      {isAuthModalOpen && (
        <div className="auth-modal-overlay" onClick={closeAuthModal}>
          <div className="auth-modal" onClick={(event) => event.stopPropagation()}>
            <div className="auth-modal-head">
              <div className="auth-modal-title-row">
                <span className="auth-logo">FD</span>
                <div>
                  <h3>{authMode === "signup" ? "Create Account" : "Login"}</h3>
                  <p>{authMode === "signup" ? "Enter your details" : "Access your account"}</p>
                </div>
              </div>
              <button type="button" className="ghost" onClick={closeAuthModal}>
                Close
              </button>
            </div>

            {(authRole === "admin" ? loggedInAdmin : loggedInCustomer) && (
              <div className="modal-account-info">
                <p>
                  <strong>Name:</strong> {authRole === "admin" ? loggedInAdmin?.name : loggedInCustomer?.name}
                </p>
                <p>
                  <strong>Role:</strong> {authRole === "admin" ? "Admin" : "Customer"}
                </p>
                {authRole === "customer" && (
                  <p>
                    <strong>Ordered:</strong> {customerOrders.length > 0 ? "Yes" : "No"}
                  </p>
                )}
                {authRole === "customer" && (
                  <p>
                    <strong>Total Orders:</strong> {customerOrders.length}
                  </p>
                )}
                {authRole === "customer" && (
                  <p>
                    <strong>Delivered:</strong> {deliveredOrdersCount}
                  </p>
                )}
                {authRole === "customer" && (
                  <p>
                    <strong>Not Delivered:</strong> {notDeliveredOrdersCount}
                  </p>
                )}
                {authRole === "customer" && (
                  <p>
                    <strong>Cart Items:</strong> {cartItems.length}
                  </p>
                )}
                <button
                  type="button"
                  className="danger"
                  onClick={authRole === "admin" ? handleAdminLogout : handleCustomerLogout}
                >
                  Logout This Account
                </button>
              </div>
            )}

            <div className="auth-modal-form">
              <p className="auth-helper-text">
                {activeSessionName ? "You can switch account by entering another credential below." : "Enter account details below."}
              </p>
              {authRole === "admin" && <p className="auth-helper-text">Use username: admin and password: 123456</p>}
              <input
                type="text"
                placeholder={authRole === "admin" ? "Admin name" : "Customer name"}
                value={customerNameInput}
                onChange={(event) => setCustomerNameInput(event.target.value)}
              />
              <input
                type="password"
                placeholder="Password"
                value={passwordInput}
                onChange={(event) => setPasswordInput(event.target.value)}
              />
              {authRole === "customer" && authMode === "signup" && (
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPasswordInput}
                  onChange={(event) => setConfirmPasswordInput(event.target.value)}
                />
              )}

              <button type="button" onClick={handleModalSubmit}>
                {authMode === "signup" ? "Create Account" : "Login"}
              </button>

              {authRole === "customer" && (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setAuthMode((prev) => (prev === "login" ? "signup" : "login"))}
                >
                  {authMode === "login" ? "Need Signup?" : "Already have account? Login"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {isEditModalOpen && (
        <div className="auth-modal-overlay" onClick={closeEditModal}>
          <div className="auth-modal" onClick={(event) => event.stopPropagation()}>
            <div className="auth-modal-head">
              <div className="auth-modal-title-row">
                <span className="auth-logo">FD</span>
                <div>
                  <h3>Edit Menu Item</h3>
                  <p>Update selected dish details</p>
                </div>
              </div>
              <button type="button" className="ghost" onClick={closeEditModal}>
                Close
              </button>
            </div>

            <form onSubmit={(event) => handleFoodSubmit(event, "edit")} className="admin-form">
              <input
                type="text"
                placeholder="Food name"
                value={editFoodForm.name}
                onChange={(event) => setEditFoodForm({ ...editFoodForm, name: event.target.value })}
                required
              />
              <input
                type="number"
                min="1"
                placeholder="Price"
                value={editFoodForm.price}
                onChange={(event) => setEditFoodForm({ ...editFoodForm, price: event.target.value })}
                required
              />
              <select
                value={editFoodForm.category}
                onChange={(event) => setEditFoodForm({ ...editFoodForm, category: event.target.value })}
              >
                {categoryOptions.filter((item) => item !== "All").map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Image URL (optional, auto by dish if empty)"
                value={editFoodForm.imageUrl}
                onChange={(event) => setEditFoodForm({ ...editFoodForm, imageUrl: event.target.value })}
              />
              <input
                type="text"
                placeholder="Dietary tags (comma separated)"
                value={editFoodForm.dietaryTags}
                onChange={(event) => setEditFoodForm({ ...editFoodForm, dietaryTags: event.target.value })}
              />
              <textarea
                rows="3"
                placeholder="Description"
                value={editFoodForm.description}
                onChange={(event) => setEditFoodForm({ ...editFoodForm, description: event.target.value })}
              />
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={editFoodForm.bestSeller}
                  onChange={(event) => setEditFoodForm({ ...editFoodForm, bestSeller: event.target.checked })}
                />
                Mark as Best Seller
              </label>
              <button type="submit">Update Item</button>
              <button type="button" className="secondary" onClick={closeEditModal}>
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}

      {isOrdersModalOpen && (
        <div className="auth-modal-overlay" onClick={() => setIsOrdersModalOpen(false)}>
          <div className="auth-modal" onClick={(event) => event.stopPropagation()}>
            <div className="auth-modal-head">
              <div className="auth-modal-title-row">
                <span className="auth-logo">FD</span>
                <div>
                  <h3>My Orders</h3>
                  <p>{loggedInCustomer ? `${customerOrders.length} orders` : "Login required"}</p>
                </div>
              </div>
              <button type="button" className="ghost" onClick={() => setIsOrdersModalOpen(false)}>
                Close
              </button>
            </div>

            {!loggedInCustomer ? (
              <p className="empty-text">Please login to view your orders.</p>
            ) : customerOrders.length === 0 ? (
              <p className="empty-text">No orders yet for this account.</p>
            ) : (
              <ul className="customer-orders-list orders-modal-list">
                {customerOrders.map((order) => (
                  <li key={order.id}>
                    <strong>
                      {(order.items || [])
                        .map((item) => `${item.foodName} x ${item.quantity}`)
                        .join(", ") || `${order.foodName} x ${order.quantity}`}
                    </strong>
                    <p>
                      {formatCurrency(order.totalPrice)} | Status: {formatStatusLabel(order.status)}
                    </p>
                    <p className={isDeliveredStatus(order.status) ? "order-delivery-state delivered" : "order-delivery-state pending"}>
                      {isDeliveredStatus(order.status) ? "Delivered" : "Not Delivered"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
