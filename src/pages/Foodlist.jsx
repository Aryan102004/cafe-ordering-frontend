import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import "../ui.css";

const getFoodIcon = (name = "") => {
  const value = name.toLowerCase();

  if (/coffee|tea|chai|latte|cappuccino|cold drink|milk|shake|lassi|juice|panna|sip/.test(value)) return "☕";
  if (/pizza/.test(value)) return "🍕";
  if (/burger/.test(value)) return "🍔";
  if (/sandwich/.test(value)) return "🥪";
  if (/fries|potato|aloo|paratha|roti|pakora|papad/.test(value)) return "🍟";
  if (/dosa|idli|vada|sambhar|uttapam/.test(value)) return "🥞";
  if (/rice|biryani|pulao|jeera/.test(value)) return "🍚";
  if (/pasta|macaroni|maggi|noodles|chowmein/.test(value)) return "🍜";
  if (/paneer|chilli|manchurian|mushroom|masala|chana|roast/.test(value)) return "🥘";
  if (/cake|ice cream|chocolate|oreo|sweet/.test(value)) return "🍨";
  return "🍽️";
};

const CATEGORY_ORDER = [
  "Pizza", "Sandwich", "Burger", "Maggi", "Pasta", "Chowmein",
  "Sweet Corn", "French Fries", "Soya", "Chana", "Dosa", "Paneer",
  "Manchurian", "Chilli", "Snacks", "Salad", "Papad", "Sabji",
  "Roti", "Rice", "Soup", "Hot Coffee", "Cold Coffee", "Tea",
  "Lassi", "Shake", "Nimbu Pani",
];

const CATEGORY_ICONS = {
  Pizza: "🍕", Sandwich: "🥪", Burger: "🍔", Maggi: "🍜",
  Pasta: "🍝", Chowmein: "🥡", "Sweet Corn": "🌽",
  "French Fries": "🍟", Soya: "🥘", Chana: "🫘", Dosa: "🥞",
  Paneer: "🧀", Manchurian: "🥢", Chilli: "🌶️", Snacks: "🥟",
  Salad: "🥗", Papad: "🫓", Sabji: "🍛", Roti: "🫓", Rice: "🍚",
  Soup: "🍲", "Hot Coffee": "☕", "Cold Coffee": "🧋", Tea: "🍵",
  Lassi: "🥛", Shake: "🥤", "Nimbu Pani": "🍋",
  Beverages: "🥤", Fries: "🍟",
};

const getCategoryIcon = (category = "") =>
  CATEGORY_ICONS[category] || "🍽️";

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function FoodList() {
  const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [orderError, setOrderError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  useEffect(() => {
    let active = true;

    api.get("/api/food")
      .then((res) => {
        if (!active) return;

        const data = Array.isArray(res.data)
          ? res.data
          : res.data?.foods || [];

        setFoods(data);
        setLoadError("");
      })
      .catch((error) => {
        if (!active) return;

        setLoadError(
          error.response?.data?.message ||
          "We couldn't load the menu. Please check your connection and try again."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const values = [...new Set(
      foods.map((food) => food.category?.trim() || "Other")
    )];

    values.sort((a, b) => {
      const aIndex = CATEGORY_ORDER.indexOf(a);
      const bIndex = CATEGORY_ORDER.indexOf(b);

      if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;

      return aIndex - bIndex;
    });

    return ["All", ...values];
  }, [foods]);

  const visibleFoods = useMemo(() => {
    const term = search.trim().toLowerCase();

    return foods.filter((food) => {
      const matchesSearch =
        !term ||
        food.name?.toLowerCase().includes(term) ||
        food.category?.toLowerCase().includes(term);

      const matchesCategory =
        activeCategory === "All" ||
        (food.category?.trim() || "Other") === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [foods, search, activeCategory]);

  const groupedFoods = useMemo(() => {
    if (activeCategory !== "All") return [];

    return categories
      .filter((category) => category !== "All")
      .map((category) => ({
        category,
        items: visibleFoods.filter(
          (food) => (food.category?.trim() || "Other") === category
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, visibleFoods, activeCategory]);

  const cartCount = cart.reduce(
    (total, item) => total + item.qty,
    0
  );

  const subtotal = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * item.qty,
    0
  );

  const addToCart = (food) => {
    setOrderError("");

    setCart((current) => {
      const found = current.find(
        (item) => item._id === food._id
      );

      return found
        ? current.map((item) =>
            item._id === food._id
              ? { ...item, qty: item.qty + 1 }
              : item
          )
        : [...current, { ...food, qty: 1 }];
    });
  };

  const changeQuantity = (foodId, change) => {
    setCart((current) =>
      current
        .map((item) =>
          item._id === foodId
            ? { ...item, qty: item.qty + change }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (foodId) => {
    setCart((current) =>
      current.filter((item) => item._id !== foodId)
    );
  };

  const placeOrder = async () => {
    if (!cart.length || placingOrder) return;

    setPlacingOrder(true);
    setOrderError("");

    try {
      await api.post("/api/order/place", {
        items: cart.map((item) => ({
          foodId: item._id,
          quantity: item.qty,
        })),
        paymentMethod,
      });

      setCart([]);
      setPaymentMethod("Cash");

      alert(
        paymentMethod === "UPI"
          ? "Order placed! Your UPI payment is pending verification."
          : "Order placed successfully! Please pay in cash."
      );
    } catch (error) {
      setOrderError(
        error.response?.data?.message ||
        "We couldn't place your order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <main className="menu-page menu-redesign">
      <div className="menu-shell">
        <section className="menu-main">
          <header className="menu-heading">
            <div>
              <p className="menu-eyebrow">
                FRESHLY PREPARED • MADE WITH CARE
              </p>
              <h1>Explore our menu</h1>
              <p className="menu-subtitle">
                Find your favourites and add them to your order.
              </p>
            </div>

            <div className="menu-count">
              <span>{foods.length}</span>
              <small>menu items</small>
            </div>
          </header>

          <div className="menu-toolbar">
            <label className="menu-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search dishes, drinks..."
                aria-label="Search menu"
              />

              {search && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </label>

            <span className="menu-results">
              {visibleFoods.length}{" "}
              {visibleFoods.length === 1 ? "item" : "items"}
            </span>
          </div>

          {categories.length > 1 && (
            <nav className="menu-categories" aria-label="Food categories">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={`category-chip ${
                    activeCategory === category ? "active" : ""
                  }`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </nav>
          )}

          {loading ? (
            <div className="menu-state">
              <span className="menu-loader" />
              <p>Preparing the menu...</p>
            </div>
          ) : loadError ? (
            <div className="menu-state menu-state-error">
              <span>⚠️</span>
              <h3>Menu unavailable</h3>
              <p>{loadError}</p>
              <button
                type="button"
                className="menu-retry"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          ) : visibleFoods.length === 0 ? (
            <div className="menu-state">
              <span>🔎</span>
              <h3>No dishes found</h3>
              <p>Try another search or choose a different category.</p>
              <button
                type="button"
                className="menu-retry"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="menu-category-sections">
              {(activeCategory === "All"
                ? groupedFoods
                : [{ category: activeCategory, items: visibleFoods }]
              ).map((group) => (
                <section
                  className="menu-category-section"
                  key={group.category}
                >
                  <div className="menu-section-heading">
                    <div className="menu-section-title-wrap">
                      <span
                        className="menu-section-icon"
                        aria-hidden="true"
                      >
                        {getCategoryIcon(group.category)}
                      </span>
                      <div>
                        <h2>{group.category}</h2>
                        <p>
                          {group.items.length}{" "}
                          {group.items.length === 1 ? "item" : "items"}
                        </p>
                      </div>
                    </div>

                    {activeCategory === "All" && (
                      <button
                        type="button"
                        className="menu-view-category"
                        onClick={() => setActiveCategory(group.category)}
                      >
                        View category →
                      </button>
                    )}
                  </div>

                  <div className="menu-grid menu-grid-redesign">
                    {group.items.map((food) => {
                      const cartItem = cart.find(
                        (item) => item._id === food._id
                      );

                      return (
                        <article
                          className="food-card food-card-redesign"
                          key={food._id}
                        >
                          <div className="food-card-top">
                            <div className="food-icon" aria-hidden="true">
                              {getFoodIcon(food.name)}
                            </div>
                            <span className="food-category">
                              {group.category}
                            </span>
                          </div>

                          <div className="food-card-details">
                            <h3>{food.name}</h3>
                            <p className="food-price">
                              {formatPrice(food.price)}
                            </p>
                          </div>

                          <div className="food-card-action">
                            {cartItem ? (
                              <div
                                className="menu-card-qty"
                                aria-label={`Quantity ${cartItem.qty}`}
                              >
                                <button
                                  type="button"
                                  onClick={() => changeQuantity(food._id, -1)}
                                  aria-label={`Remove one ${food.name}`}
                                >
                                  −
                                </button>
                                <span>{cartItem.qty}</span>
                                <button
                                  type="button"
                                  onClick={() => addToCart(food)}
                                  aria-label={`Add one ${food.name}`}
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="add-btn add-btn-redesign"
                                onClick={() => addToCart(food)}
                              >
                                Add to cart <span aria-hidden="true">+</span>
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </section>

        <aside className="cart-panel cart-panel-redesign">
          <div className="cart-heading">
            <div>
              <p className="cart-eyebrow">YOUR SELECTION</p>
              <h2>Your cart</h2>
            </div>
            <span className="cart-count">{cartCount}</span>
          </div>

          {cart.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon" aria-hidden="true">
                🛍️
              </div>
              <h3>Your cart is empty</h3>
              <p>
                Choose something delicious from the menu to get started.
              </p>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item) => (
                  <div
                    className="cart-item cart-item-redesign"
                    key={item._id}
                  >
                    <div className="cart-item-icon" aria-hidden="true">
                      {getFoodIcon(item.name)}
                    </div>

                    <div className="cart-item-content">
                      <h4>{item.name}</h4>
                      <span>{formatPrice(item.price)} each</span>
                      <div className="cart-quantity">
                        <button
                          type="button"
                          onClick={() => changeQuantity(item._id, -1)}
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => changeQuantity(item._id, 1)}
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-end">
                      <strong>
                        {formatPrice(Number(item.price || 0) * item.qty)}
                      </strong>
                      <button
                        type="button"
                        className="remove-item"
                        onClick={() => removeFromCart(item._id)}
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="clear-cart"
                onClick={() => setCart([])}
              >
                Clear cart
              </button>

              <div className="cart-summary">
                <div className="summary-line">
                  <span>Items ({cartCount})</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>
                <div className="summary-total">
                  <span>Subtotal</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>
                <p className="cart-note">
                  Taxes or additional charges, if applicable, will be confirmed
                  with your order.
                </p>
              </div>

              {/* Payment method selection */}
              <div
                className="payment-section"
                style={{
                  marginTop: "20px",
                  padding: "16px",
                  border: "1px solid var(--border-color, #e5e7eb)",
                  borderRadius: "12px",
                }}
              >
                <h3 style={{ marginTop: 0 }}>Choose Payment Method</h3>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "12px",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Cash"
                    checked={paymentMethod === "Cash"}
                    onChange={() => setPaymentMethod("Cash")}
                  />
                  <span>Cash Payment</span>
                </label>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="UPI"
                    checked={paymentMethod === "UPI"}
                    onChange={() => setPaymentMethod("UPI")}
                  />
                  <span>UPI Payment</span>
                </label>

                {paymentMethod === "UPI" && (
                  <div
                    className="upi-payment-box"
                    style={{
                      marginTop: "18px",
                      padding: "18px",
                      textAlign: "center",
                      borderRadius: "12px",
                      background: "#ffffff",
                      color: "#222222",
                      border: "1px solid #dddddd",
                    }}
                  >
                    <h3 style={{ color: "#222222" }}>
                      Scan QR Code to Pay
                    </h3>

                    <img
                      src="/QR.webp"
                      alt="Malti Cafe UPI QR Code"
                      style={{
                        width: "220px",
                        height: "220px",
                        maxWidth: "100%",
                        objectFit: "contain",
                        display: "block",
                        margin: "15px auto",
                        background: "#ffffff",
                      }}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />

                    <p style={{ color: "#333333" }}>
                      Scan this QR code using any UPI payment app.
                    </p>
                    <p style={{ color: "#333333" }}>
                      After payment, click Place Order.
                    </p>
                    <small style={{ color: "#666666" }}>
                      Your payment will remain pending until verified by the
                      cafe.
                    </small>
                  </div>
                )}
              </div>

              {orderError && (
                <p className="order-error" role="alert">
                  {orderError}
                </p>
              )}

              <button
                type="button"
                className="pay-btn place-order-btn"
                onClick={placeOrder}
                disabled={placingOrder || cart.length === 0}
              >
                {placingOrder ? "Placing order..." : "Place Order"}
                {!placingOrder && <span aria-hidden="true">→</span>}
              </button>

              <p className="secure-order-note">
                Review your items before placing the order.
              </p>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}

export default FoodList;
