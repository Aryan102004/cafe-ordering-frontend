
import { useEffect, useState } from "react";
import api from "../api/axios";
import "../ui.css";

function AdminPanel() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/api/order");
        const data = Array.isArray(res.data)
          ? res.data
          : res.data.orders || [];

        setOrders(data);
      } catch (err) {
        console.error("Failed to load orders:", err);
        setError("Unable to load orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);

      await api.put(`/api/order/${id}`, { status });

      setOrders((prev) =>
        prev.map((order) =>
          order._id === id ? { ...order, status } : order
        )
      );
    } catch (err) {
      console.error("Status update failed:", err);
      alert("Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const totalRevenue = orders.reduce(
    (sum, order) =>
      sum + (Number(order.totalAmount) || 0),
    0
  );

  const pendingOrders = orders.filter(
    (order) => order.status === "Payment Pending"
  ).length;

  const completedOrders = orders.filter(
    (order) => order.status === "Completed"
  ).length;

  const getStatusClass = (status) => {
    switch (status) {
      case "Paid":
        return "paid";
      case "Preparing":
        return "preparing";
      case "Completed":
        return "completed";
      default:
        return "pending";
    }
  };

  return (
    <main className="admin-container">
      <div className="admin-heading">
        <div>
          <p className="admin-eyebrow">MALTI CAFE MANAGEMENT</p>
          <h1>Dashboard Overview</h1>
          <p className="admin-subtitle">
            Manage customer orders and track your cafe activity.
          </p>
        </div>

        <button
          className="admin-refresh"
          onClick={() => window.location.reload()}
        >
          ↻ Refresh
        </button>
      </div>

      <section className="admin-stats">
        <div className="admin-stat-card">
          <span className="admin-stat-icon">🛍️</span>
          <div>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">₹</span>
          <div>
            <p>Total Order Value</p>
            <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">⏳</span>
          <div>
            <p>Pending Orders</p>
            <h2>{pendingOrders}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">✓</span>
          <div>
            <p>Completed Orders</p>
            <h2>{completedOrders}</h2>
          </div>
        </div>
      </section>

      <section className="admin-orders-section">
        <div className="admin-orders-heading">
          <div>
            <h2>Recent Orders</h2>
            <p>Review orders and update their progress.</p>
          </div>
          <span className="admin-order-count">
            {orders.length} Orders
          </span>
        </div>

        {loading ? (
          <div className="admin-message">Loading orders...</div>
        ) : error ? (
          <div className="admin-message admin-error">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="admin-message">
            <span>☕</span>
            <h3>No orders yet</h3>
            <p>New customer orders will appear here.</p>
          </div>
        ) : (
          <div className="admin-grid">
            {orders.map((order) => (
              <article className="admin-card" key={order._id}>
                <div className="admin-card-top">
                  <div>
                    <span className="admin-order-label">
                      ORDER ID
                    </span>
                    <h3>#{order._id.slice(-6).toUpperCase()}</h3>
                  </div>

                  <span
                    className={`admin-status ${getStatusClass(
                      order.status
                    )}`}
                  >
                    {order.status || "Payment Pending"}
                  </span>
                </div>

                <div className="admin-card-details">
                  <p>
                    <span>Customer</span>
                    <strong>
                      {order.user?.name ||
                        order.user?.username ||
                        "Customer"}
                    </strong>
                  </p>

                  <p>
                    <span>Total Amount</span>
                    <strong className="admin-total">
                      ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                    </strong>
                  </p>

                  <p>
                    <span>Items</span>
                    <strong>
                      {order.items?.reduce(
                        (sum, item) => sum + Number(item.quantity || 0),
                        0
                      ) || 0} items
                    </strong>
                  </p>
                </div>

                {order.items?.length > 0 && (
                  <div className="admin-item-list">
                    {order.items.map((item, index) => (
                      <div key={item._id || index}>
                        <span>
                          {item.name || "Food item"} × {item.quantity}
                        </span>
                        <strong>
                          ₹{Number(item.price || 0) * Number(item.quantity || 0)}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}

                <div className="admin-card-footer">
                  <label htmlFor={`status-${order._id}`}>
                    Update Order Status
                  </label>

                  <select
                    id={`status-${order._id}`}
                    value={order.status || "Payment Pending"}
                    disabled={updatingId === order._id}
                    onChange={(e) =>
                      updateStatus(order._id, e.target.value)
                    }
                  >
                    <option>Payment Pending</option>
                    <option>Paid</option>
                    <option>Preparing</option>
                    <option>Completed</option>
                  </select>

                  {updatingId === order._id && (
                    <small>Updating status...</small>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminPanel;
