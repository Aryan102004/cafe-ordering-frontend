import { useEffect, useState } from "react";
import api from "../api/axios";
import "../ui.css";

function AdminPanel() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setError("");
      const res = await api.get("/api/order");
      const data = Array.isArray(res.data) ? res.data : res.data.orders || [];
      setOrders(data);
    } catch (err) {
      console.error("Failed to load orders:", err);
      setError(err.response?.data?.message || "Unable to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  fetchOrders();

  const interval = setInterval(() => {
    fetchOrders();
  }, 15000);

  return () => clearInterval(interval);
}, []);

  const updateStatus = async (id, status) => {
    const previousOrders = orders;
    try {
      setUpdatingId(id);
      setOrders((current) => current.map((order) =>
        order._id === id ? { ...order, status } : order
      ));
      await api.put(`/api/order/${id}`, { status });
    } catch (err) {
      console.error("Status update failed:", err);
      setOrders(previousOrders);
      window.alert(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmPayment = async (id) => {
    const confirmed = window.confirm(
      "Have you checked your cafe UPI account and confirmed that this payment was received?"
    );

    if (!confirmed) return;

    const previousOrders = orders;

    try {
      setUpdatingId(id);
      setError("");

      const res = await api.put(`/api/order/${id}/payment`, {
        paymentStatus: "Paid",
      });

      const updatedOrder = res.data?.order;

      setOrders((current) =>
        current.map((order) =>
          order._id === id
            ? {
                ...order,
                paymentStatus: updatedOrder?.paymentStatus || "Paid",
              }
            : order
        )
      );

      window.alert("Payment verified successfully.");
    } catch (err) {
      console.error("Payment verification failed:", err);
      setOrders(previousOrders);
      window.alert(
        err.response?.data?.message ||
        "Unable to verify payment. The backend payment-verification endpoint still needs to be added."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const totalRevenue = orders.reduce((sum, order) => sum + (Number(order.totalAmount) || 0), 0);
  const pendingOrders = orders.filter((order) => order.status === "Payment Pending").length;
  const completedOrders = orders.filter((order) => order.status === "Completed").length;
  const pendingUpiPayments = orders.filter(
    (order) =>
      order.paymentMethod === "UPI" &&
      order.paymentStatus === "Pending Verification" &&
      order.status !== "Cancelled"
  ).length;

  const getStatusClass = (status) => {
    switch (status) {
      case "Paid": return "paid";
      case "Preparing": return "preparing";
      case "Completed": return "completed";
      default: return "pending";
      case "Cancelled": return "cancelled";
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? "Date unavailable" :
      parsed.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  };

  const customerValue = (value) =>
    typeof value === "string" && value.trim() ? value : "Not provided";

  return (
    <main className="admin-container">
      <div className="admin-heading">
        <div>
          <p className="admin-eyebrow">MALTI CAFE MANAGEMENT</p>
          <h1>Dashboard Overview</h1>
          <p className="admin-subtitle">Manage customer orders and track your cafe activity.</p>
        </div>
        <button className="admin-refresh" onClick={fetchOrders} disabled={loading}>
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      <section className="admin-stats">
        <div className="admin-stat-card"><span className="admin-stat-icon">🛍️</span><div><p>Total Orders</p><h2>{orders.length}</h2></div></div>
        <div className="admin-stat-card"><span className="admin-stat-icon">₹</span><div><p>Total Order Value</p><h2>₹{totalRevenue.toLocaleString("en-IN")}</h2></div></div>
        <div className="admin-stat-card"><span className="admin-stat-icon">⏳</span><div><p>Pending Orders</p><h2>{pendingOrders}</h2></div></div>
        <div className="admin-stat-card"><span className="admin-stat-icon">✓</span><div><p>Completed Orders</p><h2>{completedOrders}</h2></div></div>
        <div className="admin-stat-card"><span className="admin-stat-icon">💳</span><div><p>UPI Verification Pending</p><h2>{pendingUpiPayments}</h2></div></div>
      </section>

      <section className="admin-orders-section">
        <div className="admin-orders-heading">
          <div><h2>Recent Orders</h2><p>Customer information, order items and delivery details.</p></div>
          <span className="admin-order-count">{orders.length} Orders</span>
        </div>

        {loading ? <div className="admin-message">Loading orders...</div> :
        error ? <div className="admin-message admin-error">{error}</div> :
        orders.length === 0 ? (
          <div className="admin-message"><span>☕</span><h3>No orders yet</h3><p>New customer orders will appear here.</p></div>
        ) : (
          <div className="admin-grid">
            {orders.map((order) => {
              const customer = order.user && typeof order.user === "object" ? order.user : {};
              const itemCount = order.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0;
              return (
                <article className="admin-card" key={order._id}>
                  <div className="admin-card-top">
                    <div>
                      <span className="admin-order-label">ORDER ID</span>
                      <h3>#{String(order._id).slice(-6).toUpperCase()}</h3>
                      <span className="admin-order-date">{formatDate(order.createdAt)}</span>
                    </div>
                    <span className={`admin-status ${getStatusClass(order.status)}`}>{order.status || "Payment Pending"}</span>
                  </div>

                  <section className="admin-customer-section">
                    <h4>Customer Details</h4>
                    <div className="admin-customer-grid">
                      <div className="admin-customer-field"><span>Full Name</span><strong>{customerValue(customer.name || customer.username)}</strong></div>
                      <div className="admin-customer-field"><span>Phone Number</span><strong>{customerValue(customer.phone)}</strong></div>
                      <div className="admin-customer-field"><span>Email Address</span><strong>{customerValue(customer.email)}</strong></div>
                      <div className="admin-customer-field admin-address-field"><span>Delivery Address</span><strong>{customerValue(customer.address)}</strong></div>
                    </div>
                  </section>

                  <div className="admin-card-details">
                    <p><span>Total Amount</span><strong className="admin-total">₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}</strong></p>
                    <p><span>Items</span><strong>{itemCount} items</strong></p>
                  </div>

                  <section
                    className="admin-payment-section"
                    style={{
                      marginTop: "14px",
                      padding: "14px",
                      border: "1px solid var(--border-color, #e5e7eb)",
                      borderRadius: "10px",
                    }}
                  >
                    <h4 style={{ margin: "0 0 10px" }}>Payment Details</h4>
                    <p style={{ margin: "6px 0" }}>
                      <span>Payment Method: </span>
                      <strong>{order.paymentMethod || "Not recorded"}</strong>
                    </p>
                    <p style={{ margin: "6px 0" }}>
                      <span>Payment Status: </span>
                      <strong>{order.paymentStatus || "Payment Due"}</strong>
                    </p>

                    {order.paymentMethod === "UPI" &&
                      order.paymentStatus === "Pending Verification" &&
                      order.status !== "Cancelled" && (
                        <button
                          type="button"
                          className="admin-refresh"
                          style={{ marginTop: "10px" }}
                          disabled={updatingId === order._id}
                          onClick={() => confirmPayment(order._id)}
                        >
                          {updatingId === order._id
                            ? "Verifying..."
                            : "Confirm Payment"}
                        </button>
                      )}

                    {order.paymentMethod === "UPI" &&
                      order.paymentStatus === "Paid" && (
                        <p style={{ margin: "10px 0 0", color: "green", fontWeight: 600 }}>
                          ✓ UPI payment verified
                        </p>
                      )}
                  </section>

                  {order.items?.length > 0 && (
                    <div className="admin-item-list">
                      {order.items.map((item, index) => (
                        <div key={item._id || index}>
                          <span>{item.name || "Food item"} × {item.quantity}</span>
                          <strong>₹{Number(item.price || 0) * Number(item.quantity || 0)}</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="admin-card-footer">
                    <label htmlFor={`status-${order._id}`}>Update Order Status</label>
                    <select
                    id={`status-${order._id}`}
                    value={order.status || "Payment Pending"}
                    disabled={
                    updatingId === order._id ||
                    order.status === "Cancelled"
                    }
                    onChange={(event) => updateStatus(order._id, event.target.value)}
                    >
                    <option>Payment Pending</option>
                    <option>Paid</option>
                    <option>Preparing</option>
                    <option>Completed</option>
                    <option>Cancelled</option>
                    </select>
                    {updatingId === order._id && <small>Updating status...</small>}
                  </div>
                </article>
              );
            })}
          </div>
         )}
      </section>
    </main>
  );
}

export default AdminPanel;
