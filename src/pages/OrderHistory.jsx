import { useEffect, useState } from "react";
import axios from "axios";

function OrderHistory() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("/api/order", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(res.data);
    } catch (error) {
      console.error("ORDER HISTORY ERROR:", error);
    }
  };

  return (
    <div style={{ padding: "40px", maxWidth: "900px", margin: "auto" }}>
      <h2>Order History</h2>

      {orders.length === 0 && <p>No orders found</p>}

      {orders.map((order) => (
        <div
          key={order._id}
          style={{
            border: "1px solid #ddd",
            padding: "20px",
            marginBottom: "20px",
            borderRadius: "6px",
          }}
        >
          <p>
            <b>Order ID:</b> {order._id}
          </p>
          <p>
            <b>Status:</b> {order.status}
          </p>
          <p>
            <b>Total:</b> ₹{order.totalAmount}
          </p>
          <p>
            <b>Date:</b>{" "}
            {new Date(order.createdAt).toLocaleString()}
          </p>

          <hr />

          {order.items.map((item, index) => (
            <p key={index}>
              {item.name} × {item.quantity} — ₹{item.price}
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}

export default OrderHistory;
