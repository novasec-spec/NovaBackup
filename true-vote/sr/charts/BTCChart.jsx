import { useEffect, useRef } from "react";

import {
  createChart,
} from "lightweight-charts";

export default function BTCChart() {

  const chartContainerRef = useRef();

  useEffect(() => {

    // =========================
    // CREATE CHART
    // =========================

    const chart = createChart(
      chartContainerRef.current,
      {
        width: chartContainerRef.current.clientWidth,
        height: 500,

        layout: {
          background: {
            color: "#0f172a",
          },
          textColor: "#CBD5E1",
        },

        grid: {
          vertLines: {
            color: "#1e293b",
          },
          horzLines: {
            color: "#1e293b",
          },
        },

        crosshair: {
          mode: 1,
        },

        rightPriceScale: {
          borderColor: "#334155",
        },

        timeScale: {
          borderColor: "#334155",
        },
      }
    );

    // =========================
    // ADD AREA SERIES
    // =========================

    const areaSeries = chart.addAreaSeries({

      topColor: "rgba(34,197,94,0.4)",

      bottomColor: "rgba(34,197,94,0.0)",

      lineColor: "rgba(34,197,94,1)",

      lineWidth: 3,

    });

    // =========================
    // FAKE BTC DATA
    // =========================

    const data = [

      { time: "2026-05-01", value: 95000 },
      { time: "2026-05-02", value: 96000 },
      { time: "2026-05-03", value: 94500 },
      { time: "2026-05-04", value: 98000 },
      { time: "2026-05-05", value: 100000 },
      { time: "2026-05-06", value: 102000 },
      { time: "2026-05-07", value: 101000 },
      { time: "2026-05-08", value: 104000 },
      { time: "2026-05-09", value: 106000 },
      { time: "2026-05-10", value: 103000 },
      { time: "2026-05-11", value: 108000 },

    ];

    areaSeries.setData(data);

    // =========================
    // RESPONSIVE RESIZE
    // =========================

    const handleResize = () => {

      chart.applyOptions({
        width: chartContainerRef.current.clientWidth,
      });

    };

    window.addEventListener(
      "resize",
      handleResize
    );

    // =========================
    // CLEANUP
    // =========================

    return () => {

      window.removeEventListener(
        "resize",
        handleResize
      );

      chart.remove();

    };

  }, []);

  return (

    <div
      ref={chartContainerRef}
      className="w-full"
    />

  );

}
