import { useEffect, useState } from "react";
import api from "../api/axios";
import "../ui.css";

function AdminPanel() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/api/order")
      .then((res) => setOrders(res.data))
      .catch(() => alert("Failed to load orders"));
  }, []);

  const updateStatus = async (id, status) => {
    await api.put(`/api/order/${id}`, { status });
    setOrders((prev) =>
      prev.map((o) => (o._id === id ? { ...o, status } : o))
    );
  };

  return (
    <div className="admin-container">
      <h2>Admin Dashboard</h2>

      <div className="admin-grid">
        {orders.map((order) => (
          <div key={order._id} className="admin-card">
            <p><b>User:</b> {order.user?.name}</p>
            <p><b>Total:</b> ₹{order.totalAmount}</p>

            <select
              value={order.status}
              onChange={(e) => updateStatus(order._id, e.target.value)}
            >
              <option>Payment Pending</option>
              <option>Paid</option>
              <option>Preparing</option>
              <option>Completed</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminPanel;