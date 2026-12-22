import type { Metadata } from "next";
import Dashboard from "./_client/Dashboard";
import "./_client/style.css";

export const metadata: Metadata = {
  title: "Battery Finance",
  description: "Compare battery material prices, supply chain stocks and cell chemistry costs. Explore recent research and industry news.",
};

export default function BatteryPage() {
  return (
    <>
      <Dashboard />
      <noscript>
        <main className="site-page">
          <h1>Battery Finance</h1>
          <p>Enable JavaScript for interactive charts, prices and cost estimates.</p>
        </main>
      </noscript>
    </>
  );
}
