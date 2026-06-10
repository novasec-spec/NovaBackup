import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// Helper to format numbers for display
const formatNumber = (num, decimals = 2) => {
  return num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export default function Trade() {
  // =========================
  // MARKET DATA
  // =========================
  const [btcPrice, setBtcPrice] = useState(0);
  const [priceHistory, setPriceHistory] = useState([]);
  const [priceChange24h, setPriceChange24h] = useState(0);

  // =========================
  // USER DATA
  // =========================
  const [balance, setBalance] = useState(() => {
    const savedBalance = localStorage.getItem("balance");
    return savedBalance ? JSON.parse(savedBalance) : 10000;
  });

  const [btcOwned, setBtcOwned] = useState(() => {
    const savedBTC = localStorage.getItem("btcOwned");
    return savedBTC ? JSON.parse(savedBTC) : 0;
  });

  // =========================
  // INPUT
  // =========================
  const [amount, setAmount] = useState("");
  const [tradeType, setTradeType] = useState("BUY");

  // =========================
  // TRADE HISTORY
  // =========================
  const [trades, setTrades] = useState(() => {
    const savedTrades = localStorage.getItem("trades");
    return savedTrades ? JSON.parse(savedTrades) : [];
  });

  // =========================
  // UI STATE
  // =========================
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  // =========================
  // FETCH BTC PRICE (with 24h change)
  // =========================
  async function fetchPrice() {
    try {
      const response = await axios.get(
        "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true"
      );
      const newPrice = response.data.bitcoin.usd;
      const change = response.data.bitcoin.usd_24h_change || 0;

      setBtcPrice(newPrice);
      setPriceChange24h(change);
      setLastUpdate(new Date());
      setIsLoading(false);

      // Update price history for chart (keep last 60 points)
      setPriceHistory((prev) => {
        const newPoint = {
          time: new Date().toLocaleTimeString(),
          price: newPrice,
        };
        const updated = [...prev, newPoint];
        return updated.slice(-60);
      });
    } catch (error) {
      console.error("Error fetching price:", error);
    }
  }

  // =========================
  // INITIAL LOAD & REAL-TIME UPDATES (every second)
  // =========================
  useEffect(() => {
    fetchPrice();

    const interval = setInterval(() => {
      fetchPrice();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // =========================
  // PERSIST USER DATA
  // =========================
  useEffect(() => {
    localStorage.setItem("balance", JSON.stringify(balance));
    localStorage.setItem("btcOwned", JSON.stringify(btcOwned));
  }, [balance, btcOwned]);

  useEffect(() => {
    localStorage.setItem("trades", JSON.stringify(trades));
  }, [trades]);

  // =========================
  // RESET SIMULATION
  // =========================
  function resetSimulation() {
    if (confirm("Are you sure you want to reset all trading data?")) {
      setBalance(10000);
      setBtcOwned(0);
      setTrades([]);
      setAmount("");
      setTradeType("BUY");
      alert("Simulation reset to initial state.");
    }
  }

  // =========================
  // BUY BTC
  // =========================
  function buyBTC() {
    const usdAmount = Number(amount);

    if (!usdAmount || usdAmount <= 0) {
      alert("Enter valid amount");
      return;
    }

    if (usdAmount > balance) {
      alert("Insufficient balance");
      return;
    }

    const btcAmount = usdAmount / btcPrice;

    setBalance(balance - usdAmount);
    setBtcOwned(btcOwned + btcAmount);
    setTrades([
      ...trades,
      {
        type: "BUY",
        usd: usdAmount,
        btc: btcAmount,
        price: btcPrice,
        time: new Date().toLocaleString(),
      },
    ]);
    setAmount("");
    alert("BTC Purchased Successfully");
  }

  // =========================
  // SELL BTC
  // =========================
  function sellBTC() {
    const usdAmount = Number(amount);

    if (!usdAmount || usdAmount <= 0) {
      alert("Enter valid amount");
      return;
    }

    const btcToSell = usdAmount / btcPrice;

    if (btcToSell > btcOwned) {
      alert("Not enough BTC");
      return;
    }

    setBalance(balance + usdAmount);
    setBtcOwned(btcOwned - btcToSell);
    setTrades([
      ...trades,
      {
        type: "SELL",
        usd: usdAmount,
        btc: btcToSell,
        price: btcPrice,
        time: new Date().toLocaleString(),
      },
    ]);
    setAmount("");
    alert("BTC Sold Successfully");
  }

  // =========================
  // PORTFOLIO CALCULATIONS
  // =========================
  const portfolioValue = btcOwned * btcPrice;
  const totalAccountValue = balance + portfolioValue;
  const totalProfitLoss = totalAccountValue - 10000;
  const profitLossPercent = (totalProfitLoss / 10000) * 100;

  if (isLoading && priceHistory.length === 0) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl mb-4">Loading BTC Price...</div>
          <div className="animate-pulse text-slate-400">Fetching live data</div>
        </div>
      </div>
    );
  }

  // =========================
  // UI
  // =========================
  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      {/* HEADER */}
      <div className="mb-8 flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-5xl font-bold">Trade BTC</h1>
          <p className="text-slate-400 mt-2">Paper Trading Simulator • Live Updates Every Second</p>
        </div>
        <button
          onClick={resetSimulation}
          className="bg-slate-700 hover:bg-slate-600 transition px-6 py-3 rounded-xl font-semibold"
        >
          Reset Simulation
        </button>
      </div>

      {/* STATS GRID */}
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-800 p-6 rounded-2xl">
          <p className="text-slate-400 mb-2">Cash Balance</p>
          <h2 className="text-3xl font-bold text-green-400">${balance.toFixed(2)}</h2>
        </div>

        <div className="bg-slate-800 p-6 rounded-2xl">
          <p className="text-slate-400 mb-2">BTC Price</p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <h2 className="text-3xl font-bold text-yellow-400">
              ${btcPrice?.toLocaleString() || "0"}
            </h2>
            <span
              className={`text-sm font-semibold ${
                priceChange24h >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              {priceChange24h >= 0 ? "▲" : "▼"} {Math.abs(priceChange24h).toFixed(2)}%
            </span>
          </div>
        </div>

        <div className="bg-slate-800 p-6 rounded-2xl">
          <p className="text-slate-400 mb-2">BTC Owned</p>
          <h2 className="text-3xl font-bold text-orange-400">{btcOwned.toFixed(6)}</h2>
        </div>

        <div className="bg-slate-800 p-6 rounded-2xl">
          <p className="text-slate-400 mb-2">Total Account</p>
          <h2 className="text-3xl font-bold text-cyan-400">${totalAccountValue.toFixed(2)}</h2>
        </div>
      </div>

      {/* LIVE CHART */}
      <div className="bg-slate-800 p-6 rounded-2xl mb-8">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
          <h2 className="text-2xl font-bold">Live Price Chart (Updates every second)</h2>
          <p className="text-slate-400 text-sm">Last update: {lastUpdate.toLocaleTimeString()}</p>
        </div>
        <div style={{ width: "100%", height: 400 }}>
          <ResponsiveContainer>
            <LineChart data={priceHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis 
                dataKey="time" 
                stroke="#94a3b8" 
                fontSize={12} 
                tick={{ fill: "#94a3b8" }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={["auto", "auto"]}
                stroke="#94a3b8"
                fontSize={12}
                tick={{ fill: "#94a3b8" }}
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: "#1e293b", border: "none", borderRadius: "8px" }}
                labelStyle={{ color: "#cbd5e1" }}
                formatter={(value) => [`$${value.toLocaleString()}`, "BTC Price"]}
              />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#fbbf24"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* MAIN TRADE PANEL */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* LEFT - TRADE CONTROLS */}
        <div className="bg-slate-800 p-6 rounded-2xl lg:col-span-2">
          <h2 className="text-3xl font-bold mb-6">Execute Trade</h2>

          {/* Trade Type Toggle */}
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setTradeType("BUY")}
              className={`flex-1 py-3 rounded-xl font-bold transition ${
                tradeType === "BUY"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              Buy BTC
            </button>
            <button
              onClick={() => setTradeType("SELL")}
              className={`flex-1 py-3 rounded-xl font-bold transition ${
                tradeType === "SELL"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              Sell BTC
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-slate-400">USD Amount</label>
              <input
                type="number"
                placeholder="Enter USD amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-4 rounded-xl bg-slate-700 outline-none text-white"
              />
            </div>

            {/* Trade Preview */}
            {amount && btcPrice > 0 && (
              <div className="bg-slate-700 p-4 rounded-xl">
                <p className="text-slate-300">
                  {tradeType === "BUY" ? "BTC You Will Receive:" : "BTC You Will Sell:"}
                </p>
                <h2 className="text-2xl font-bold text-yellow-400 mt-2">
                  {(Number(amount) / btcPrice).toFixed(6)} BTC
                </h2>
                <p className="text-slate-300 text-sm mt-2">
                  @ ${btcPrice.toLocaleString()} per BTC
                </p>
              </div>
            )}

            {/* Execute Button */}
            <button
              onClick={tradeType === "BUY" ? buyBTC : sellBTC}
              className={`w-full py-4 rounded-xl text-xl font-bold transition ${
                tradeType === "BUY"
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {tradeType === "BUY" ? "Buy BTC" : "Sell BTC"}
            </button>
          </div>
        </div>

        {/* RIGHT - PORTFOLIO + P&L */}
        <div className="bg-slate-800 p-6 rounded-2xl">
          <h2 className="text-3xl font-bold mb-6">Portfolio Summary</h2>
          <div className="space-y-6">
            <div>
              <p className="text-slate-400">BTC Market Value</p>
              <h2 className="text-3xl font-bold text-orange-400 mt-2">
                ${portfolioValue.toFixed(2)}
              </h2>
            </div>
            <div>
              <p className="text-slate-400">Available Cash</p>
              <h2 className="text-3xl font-bold text-green-400 mt-2">${balance.toFixed(2)}</h2>
            </div>
            <div>
              <p className="text-slate-400">Total Assets</p>
              <h2 className="text-3xl font-bold text-cyan-400 mt-2">
                ${totalAccountValue.toFixed(2)}
              </h2>
            </div>
            <div className="pt-4 border-t border-slate-700">
              <p className="text-slate-400">Total P&L (from start)</p>
              <h2
                className={`text-3xl font-bold mt-2 ${
                  totalProfitLoss >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {totalProfitLoss >= 0 ? "+" : ""}${totalProfitLoss.toFixed(2)}
                <span className="text-lg ml-2">({profitLossPercent.toFixed(2)}%)</span>
              </h2>
            </div>
          </div>
        </div>
      </div>

      {/* TRADE HISTORY TABLE */}
      <div className="bg-slate-800 p-6 rounded-2xl mt-8 overflow-x-auto">
        <h2 className="text-2xl font-bold mb-4">Trade History</h2>
        {trades.length === 0 ? (
          <p className="text-slate-400 text-center py-8">No trades yet. Start trading above!</p>
        ) : (
          <table className="w-full text-left min-w-[500px]">
            <thead className="border-b border-slate-700">
              <tr>
                <th className="pb-3">Type</th>
                <th className="pb-3">USD Amount</th>
                <th className="pb-3">BTC Amount</th>
                <th className="pb-3">Price</th>
                <th className="pb-3">Time</th>
              </tr>
            </thead>
            <tbody>
              {trades
                .slice()
                .reverse()
                .map((trade, idx) => (
                  <tr key={idx} className="border-b border-slate-700/50">
                    <td className="py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          trade.type === "BUY"
                            ? "bg-green-900 text-green-300"
                            : "bg-red-900 text-red-300"
                        }`}
                      >
                        {trade.type}
                      </span>
                    </td>
                    <td className="py-3">${trade.usd.toFixed(2)}</td>
                    <td className="py-3">{trade.btc.toFixed(6)}</td>
                    <td className="py-3">${trade.price.toLocaleString()}</td>
                    <td className="py-3 text-slate-400">{trade.time}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
