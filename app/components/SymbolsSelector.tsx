"use client";

import { useState } from "react";
import { OrderBookWidget } from "./OrderBookWidget";

const SYMBOLS = ["BTCUSDT", "ETHUSDT", "BNBUSDT", "SOLUSDT", "XRPUSDT"];

export default function SymbolsSelector() {
  const [symbol, setSymbol] = useState("BTCUSDT");

  return (
    <div>
      <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
        {SYMBOLS.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <OrderBookWidget symbol={symbol} />
    </div>
  );
}
