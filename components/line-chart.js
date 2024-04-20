import React from "react";
import {
  CategoryScale,
  Chart as ChartJs,
  Filler,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";

import { Line } from "react-chartjs-2";
ChartJs.register(
  CategoryScale,
  LinearScale,
  Filler,
  LineElement,
  PointElement,
  Tooltip
);

const labels = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function LineChart({ height }) {
  return (
    <div className="pb-6">
      <Line
        height={height}
        options={{
          scales: {
            x: {
              grid: {
                tickWidth: 0,
                color: "#1C00371C",
                lineWidth: 1,
              },
              ticks: {
                color: "#65636D",
              },
            },
            y: {
              grid: {
                tickWidth: 0,
                color: "#1C00371C",
                lineWidth: 1,
              },
              ticks: {
                color: "#65636D",
              },
            },
          },
        }}
        data={{
          labels,
          datasets: [
            {
              data: [
                18932, 27456, 36891, 37590, 45678, 48235, 55782, 62541, 72137,
                80934, 89910, 92384,
              ],
              borderColor: "#3AB98D",
              pointStyle: "circle",
              pointBackgroundColor: "transparent",
              pointBorderColor: "transparent",
              pointBorderWidth: 4,
              pointHoverRadius: 8,
              pointHoverBackgroundColor: "#3AB98D",
              pointHoverBorderColor: "white",
              pointHoverBorderWidth: 4,
              pointRadius: 8,
              backgroundColor: ({ chart: { chartArea, ctx } }) => {
                if (!chartArea) return;
                const { top, bottom } = chartArea;
                const gradientBg = ctx.createLinearGradient(0, top, 0, bottom);
                gradientBg.addColorStop(0, "rgba(58, 185, 141, 0.20)");
                gradientBg.addColorStop(1, "rgba(58, 185, 141, 0)");
                return gradientBg;
              },
              fill: true,
            },
          ],
        }}
      />
    </div>
  );
}

export { LineChart };
