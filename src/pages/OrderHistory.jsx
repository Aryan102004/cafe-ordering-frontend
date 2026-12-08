
import { useEffect, useState } from "react";
import axios from "axios";

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const getToken = () => localStorage.getItem("token");

  const fetchOrders = async () => {
    try {
      const res = await axios.get("/api/order/my", {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      setOrders(res.data);
    } catch (error) {
      console.error("ORDER HISTORY ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const cancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);

      const res = await axios.put(
        `/api/order/${orderId}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      setOrders((current) =>
        current.map((order) =>
          order._id === orderId
            ? { ...order, status: res.data.order.status }
            : order
        )
      );

      window.alert("Your order has been cancelled successfully.");
    } catch (error) {
      window.alert(
        error.response?.data?.message || "Unable to cancel your order."
      );
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <div style={{ padding: "40px" }}>Loading your orders...</div>;
  }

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
            borderRadius: "10px",
          }}
        >
          <p>
            <b>Order ID:</b> {order._id}
          </p>

          <p>
            <b>Status:</b>{" "}
            <strong
              style={{
                color:
                  order.status === "Cancelled"
                    ? "#dc2626"
                    : order.status === "Completed"
                    ? "#15803d"
                    : "#b7791f",
              }}
            >
              {order.status}
            </strong>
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
              {item.name} × {item.quantity} — ₹
              {Number(item.price) * Number(item.quantity)}
            </p>
          ))}

          {order.status === "Payment Pending" && order.paymentStatus !== "Paid" && (
            <button
              onClick={() => cancelOrder(order._id)}
              disabled={cancellingId === order._id}
              style={{
                marginTop: "15px",
                padding: "10px 18px",
                background: "#dc2626",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                opacity: cancellingId === order._id ? 0.6 : 1,
              }}
            >
              {cancellingId === order._id
                ? "Cancelling..."
                : "Cancel Order"}
            </button>
          )}

          {order.status === "Cancelled" && (
            <p style={{ color: "#dc2626", fontWeight: "bold" }}>
              This order has been cancelled.
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export default OrderHistory;
