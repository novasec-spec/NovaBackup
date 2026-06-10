import { useEffect, useState } from "react";

export default function History() {

  const [trades, setTrades] = useState([]);

  useEffect(() => {

    const savedTrades = localStorage.getItem("trades");

    if (savedTrades) {
      setTrades(JSON.parse(savedTrades));
    }

  }, []);

  return (

    <div className="p-6">

      <h1 className="text-4xl font-bold mb-6">
        Trade History
      </h1>

      <div className="space-y-4">

        {
          trades.map((trade, index) => (

            <div
              key={index}
              className="bg-slate-800 p-4 rounded-xl"
            >

              <div className="flex justify-between">

                <div>

                  <h2 className={
                    trade.type === "BUY"
                    ? "text-green-400 text-2xl"
                    : "text-red-400 text-2xl"
                  }>

                    {trade.type}

                  </h2>

                  <p>
                    USD: ${trade.usd}
                  </p>

                  <p>
                    BTC: {trade.btc.toFixed(6)}
                  </p>

                  <p>
                    Price: ${trade.price}
                  </p>

                </div>

                <div>
                  <p className="text-slate-400">
                    {trade.time}
                  </p>
                </div>

              </div>

            </div>

          ))
        }

      </div>

    </div>

  );
}
