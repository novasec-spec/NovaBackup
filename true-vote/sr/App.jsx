import { useState } from "react";
import axios from "axios";

function App() {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handlePayment = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await axios.post(
        "http://localhost:5000/stkpush",
        {
          phone,
          amount,
        }
      );

      setMessage(response.data.data.CustomerMessage);
    } catch (error) {
      console.log(error);

      setMessage("Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f172a",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
      }}
    >
      <div
        style={{
          width: "350px",
          background: "#1e293b",
          padding: "30px",
          borderRadius: "12px",
        }}
      >
        <h1>M-Pesa STK Push</h1>

        <input
          type="text"
          placeholder="2547XXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "20px",
          }}
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "20px",
          }}
        />

        <button
          onClick={handlePayment}
          disabled={loading}
          style={{
            width: "100%",
            padding: "12px",
            marginTop: "20px",
            background: "green",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          {loading ? "Processing..." : "Pay Now"}
        </button>

        <p style={{ marginTop: "20px" }}>
          {message}
        </p>
      </div>
    </div>
  );
}

export default App;
