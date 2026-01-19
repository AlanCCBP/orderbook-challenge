import { useOrderBook } from "../hooks/useOrderBook";
import { OrderBookEngineStatus } from "../types/engine_types";
import { OrderBook } from "./OrderBook";
import styles from "./OrderBookWidget.module.css";

export function OrderBookWidget({ symbol }: { symbol: string }) {
  const view = useOrderBook(symbol);

  const bestBid = view.bids[0]?.[0];
  const bestAsk = view.asks[0]?.[0];
  const spread = bestBid && bestAsk ? (bestAsk - bestBid).toFixed(2) : "-";

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.symbol}>{symbol}</div>
        <div className={styles.status}>Status: {view.status}</div>
      </div>

      <div className={styles.stats}>
        <div>Bid: {bestBid?.toFixed(2)}</div>
        <div>Ask: {bestAsk?.toFixed(2)}</div>
        <div className={styles.spread}>Spread: {spread}</div>
      </div>

      {view.status === OrderBookEngineStatus.LIVE ? (
        <OrderBook view={view} symbol={symbol} />
      ) : (
        <p>Loading order book…</p>
      )}
    </div>
  );
}
