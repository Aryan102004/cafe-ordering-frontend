import { Link } from "react-router-dom";

function OrderSuccess() {
  return (
    <div className="success-container">
      <div className="success-card">
        <h1>✅ Order Placed Successfully</h1>
        <p>Your food is being prepared 🍕</p>

        <Link to="/menu">
          <button className="primary-btn">
            Back to Menu
          </button>
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccess;
