import { useEffect, useState } from "react";
import axios from "axios";
import BTCChart from "../charts/BTCChart";

export default function Dashboard() {

  const [btcPrice, setBtcPrice] = useState(null);

  async function fetchBTCPrice() {
    try {
      const response = await axios.get(
        "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd"
      );
      setBtcPrice(response.data.bitcoin.usd);
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    fetchBTCPrice();
    const interval = setInterval(() => {
      fetchBTCPrice();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <div className="p-6">
        <h1 className="text-4xl font-bold mb-6">
          Trading Dashboard
        </h1>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-slate-800 p-6 rounded-xl">
            <h2 className="text-xl">Balance</h2>
            <p className="text-3xl font-bold mt-2">$10,000</p>
          </div>

          <div className="bg-slate-800 p-6 rounded-xl">
            <h2 className="text-xl">BTC Price</h2>
            <p className="text-3xl font-bold mt-2 text-yellow-400">
              {btcPrice ? `$${btcPrice}` : "Loading..."}
            </p>
          </div>

          <div className="bg-slate-800 p-6 rounded-xl">
            <h2 className="text-xl">Profit/Loss</h2>
            <p className="text-3xl font-bold mt-2 text-green-400">+0%</p>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-slate-800 p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-3xl font-bold">Bitcoin Chart</h2>
            <p className="text-slate-400 mt-1">Market Overview</p>
          </div>
          <div className="text-right">
            <p className="text-slate-400">BTC/USD</p>
            <h2 className="text-2xl font-bold text-yellow-400">Live Market</h2>
          </div>
        </div>
        <BTCChart />
      </div>
    </>
  );
}
