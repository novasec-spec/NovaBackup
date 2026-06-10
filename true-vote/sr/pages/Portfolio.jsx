import { useEffect, useState } from "react";
import axios from "axios";

export default function Portfolio() {

  // =========================
  // STATES
  // =========================

  const [btcPrice, setBtcPrice] = useState(0);

  const [balance, setBalance] = useState(0);

  const [btcOwned, setBtcOwned] = useState(0);

  const [trades, setTrades] = useState([]);

  // =========================
  // LOAD DATA
  // =========================

  useEffect(() => {

    const savedBalance =
      localStorage.getItem("balance");

    const savedBTC =
      localStorage.getItem("btcOwned");

    const savedTrades =
      localStorage.getItem("trades");

    if (savedBalance) {
      setBalance(JSON.parse(savedBalance));
    }

    if (savedBTC) {
      setBtcOwned(JSON.parse(savedBTC));
    }

    if (savedTrades) {
      setTrades(JSON.parse(savedTrades));
    }

    fetchBTCPrice();

  }, []);

  // =========================
  // FETCH BTC PRICE
  // =========================

  async function fetchBTCPrice() {

    try {

      const response = await axios.get(
        "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd"
      );

      setBtcPrice(
        response.data.bitcoin.usd
      );

    } catch (error) {

      console.log(error);

    }

  }

  // =========================
  // CALCULATIONS
  // =========================

  const btcMarketValue =
    btcOwned * btcPrice;

  const totalAssets =
    balance + btcMarketValue;

  const initialBalance = 10000;

  const totalProfit =
    totalAssets - initialBalance;

  const profitPercentage =
    (totalProfit / initialBalance) * 100;

  const btcAllocation =
    totalAssets > 0
      ? (btcMarketValue / totalAssets) * 100
      : 0;

  const cashAllocation =
    totalAssets > 0
      ? (balance / totalAssets) * 100
      : 0;

  // =========================
  // UI
  // =========================

  return (

    <div className="min-h-screen bg-slate-900 text-white p-6">

      {/* HEADER */}

      <div className="mb-8">

        <h1 className="text-5xl font-bold">
          Portfolio
        </h1>

        <p className="text-slate-400 mt-2">
          Portfolio Analytics Dashboard
        </p>

      </div>

      {/* TOP STATS */}

      <div className="grid md:grid-cols-4 gap-4 mb-8">

        <div className="bg-slate-800 p-6 rounded-2xl">

          <p className="text-slate-400">
            Total Assets
          </p>

          <h2 className="text-3xl font-bold text-cyan-400 mt-2">
            ${totalAssets.toFixed(2)}
          </h2>

        </div>

        <div className="bg-slate-800 p-6 rounded-2xl">

          <p className="text-slate-400">
            BTC Holdings
          </p>

          <h2 className="text-3xl font-bold text-orange-400 mt-2">
            {btcOwned.toFixed(6)}
          </h2>

        </div>

        <div className="bg-slate-800 p-6 rounded-2xl">

          <p className="text-slate-400">
            BTC Market Value
          </p>

          <h2 className="text-3xl font-bold text-yellow-400 mt-2">
            ${btcMarketValue.toFixed(2)}
          </h2>

        </div>

        <div className="bg-slate-800 p-6 rounded-2xl">

          <p className="text-slate-400">
            Cash Balance
          </p>

          <h2 className="text-3xl font-bold text-green-400 mt-2">
            ${balance.toFixed(2)}
          </h2>

        </div>

      </div>

      {/* PROFIT SECTION */}

      <div className="grid lg:grid-cols-2 gap-6 mb-8">

        {/* PROFIT CARD */}

        <div className="bg-slate-800 p-6 rounded-2xl">

          <h2 className="text-3xl font-bold mb-6">
            Profit & Loss
          </h2>

          <div className="space-y-6">

            <div>

              <p className="text-slate-400">
                Total Profit
              </p>

              <h2 className={
                totalProfit >= 0
                ? "text-4xl font-bold text-green-400 mt-2"
                : "text-4xl font-bold text-red-400 mt-2"
              }>

                ${totalProfit.toFixed(2)}

              </h2>

            </div>

            <div>

              <p className="text-slate-400">
                Performance
              </p>

              <h2 className={
                profitPercentage >= 0
                ? "text-4xl font-bold text-green-400 mt-2"
                : "text-4xl font-bold text-red-400 mt-2"
              }>

                {profitPercentage.toFixed(2)}%

              </h2>

            </div>

          </div>

        </div>

        {/* ALLOCATION CARD */}

        <div className="bg-slate-800 p-6 rounded-2xl">

          <h2 className="text-3xl font-bold mb-6">
            Asset Allocation
          </h2>

          <div className="space-y-6">

            <div>

              <div className="flex justify-between mb-2">

                <p>Bitcoin</p>

                <p>
                  {btcAllocation.toFixed(2)}%
                </p>

              </div>

              <div className="w-full bg-slate-700 rounded-full h-4">

                <div
                  className="bg-yellow-400 h-4 rounded-full"
                  style={{
                    width: `${btcAllocation}%`
                  }}
                />

              </div>

            </div>

            <div>

              <div className="flex justify-between mb-2">

                <p>Cash</p>

                <p>
                  {cashAllocation.toFixed(2)}%
                </p>

              </div>

              <div className="w-full bg-slate-700 rounded-full h-4">

                <div
                  className="bg-green-400 h-4 rounded-full"
                  style={{
                    width: `${cashAllocation}%`
                  }}
                />

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* RECENT TRADES */}

      <div className="bg-slate-800 p-6 rounded-2xl">

        <h2 className="text-3xl font-bold mb-6">
          Recent Trades
        </h2>

        <div className="space-y-4">

          {
            trades
              .slice()
              .reverse()
              .slice(0, 5)
              .map((trade, index) => (

                <div
                  key={index}
                  className="bg-slate-700 p-4 rounded-xl flex justify-between"
                >

                  <div>

                    <h2 className={
                      trade.type === "BUY"
                      ? "text-green-400 text-2xl font-bold"
                      : "text-red-400 text-2xl font-bold"
                    }>

                      {trade.type}

                    </h2>

                    <p>
                      ${trade.usd}
                    </p>

                  </div>

                  <div className="text-right">

                    <p>
                      {trade.btc.toFixed(6)} BTC
                    </p>

                    <p className="text-slate-400 text-sm">
                      {trade.time}
                    </p>

                  </div>

                </div>

              ))
          }

        </div>

      </div>

    </div>

  );
}
