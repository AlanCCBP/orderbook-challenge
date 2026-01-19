import { useEffect, useRef, useState } from "react";
import { OrderBookEngineStatus, OrderBookView } from "../types/engine_types";
import { createOrderBookEngine } from "../lib/orderbook/OrderBookEngine";

export function useOrderBook(symbol: string): OrderBookView {
  const engineRef = useRef<ReturnType<typeof createOrderBookEngine> | null>(
    null,
  );
  const [view, setView] = useState<OrderBookView>({
    bids: [],
    asks: [],
    status: OrderBookEngineStatus.CONNECTING,
  });

  useEffect(() => {
    const engine = createOrderBookEngine({ symbol });
    engineRef.current = engine;

    engine.start();

    const unsubscribe = engine.subscribe(setView);

    return () => {
      unsubscribe();
      engine.stop();
      engineRef.current = null;
    };
  }, [symbol]);

  return view;
}
