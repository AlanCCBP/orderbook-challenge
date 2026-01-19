import {
  OrderBookEngineStatus,
  OrderBookInternal,
  OrderBookView,
  Subscriber,
  SnapshotType,
  UpdateType,
} from "@/app/types/engine_types";

export const createOrderBookEngine = ({
  symbol,
  depth = 20,
  throttleMs = 100,
}: {
  symbol: string;
  depth?: number;
  throttleMs?: number;
}) => {
  let status = OrderBookEngineStatus.CONNECTING;
  let snapshotReceived: SnapshotType | undefined;
  let orderBook: OrderBookInternal | undefined;
  let notifyTimer: number | null = null;
  let ws: WebSocket | null = null;

  const subscribers = new Set<Subscriber>();
  const buffer: UpdateType[] = [];

  const getView = async () => {
    try {
      const response = await fetch(
        `https://api.binance.com/api/v3/depth?symbol=${symbol}&limit=5000`,
      );
      const data = await response.json();
      console.log("Snapshot data:", data);
      snapshotReceived = data;
    } catch (error) {
      console.error("Error fetching snapshot:", error);
      status = OrderBookEngineStatus.ERROR;
    }
  };

  const buildOrderBookFromSnapshot = (
    snapshot: SnapshotType,
  ): OrderBookInternal => {
    return {
      lastUpdateId: snapshot.lastUpdateId,
      bids: new Map(snapshot.bids.map(([p, q]) => [Number(p), Number(q)])),
      asks: new Map(snapshot.asks.map(([p, q]) => [Number(p), Number(q)])),
    };
  };

  const applyUpdate = (update: UpdateType) => {
    if (!orderBook) return;

    if (
      update.U > orderBook.lastUpdateId + 1 ||
      update.u < orderBook.lastUpdateId + 1
    ) {
      console.error("❌ GAP DETECTED");
      status = OrderBookEngineStatus.ERROR;
      ws?.close();
      return;
    }

    update.a.forEach(([price, quantity]) => {
      const p = Number(price);
      const q = Number(quantity);

      if (q === 0) {
        orderBook!.asks.delete(p);
      } else {
        orderBook!.asks.set(p, q);
      }
    });

    update.b.forEach(([price, quantity]) => {
      const p = Number(price);
      const q = Number(quantity);

      if (q === 0) {
        orderBook!.bids.delete(p);
      } else {
        orderBook!.bids.set(p, q);
      }
    });

    orderBook.lastUpdateId = update.u;
    console.log("Order book updated:", orderBook);
  };

  const sincronizeOrderBook = () => {
    if (!snapshotReceived || status === OrderBookEngineStatus.LIVE) return;

    const bridgeIndex = buffer.findIndex(
      (u) =>
        u.U <= snapshotReceived!.lastUpdateId + 1 &&
        u.u >= snapshotReceived!.lastUpdateId + 1,
    );

    if (bridgeIndex === -1) {
      return;
    }

    console.log("🧩 Bridge update found");

    status = OrderBookEngineStatus.SYNCING;

    orderBook = buildOrderBookFromSnapshot(snapshotReceived);

    const relevantUpdates = buffer.slice(bridgeIndex);
    buffer.length = 0;

    relevantUpdates.forEach(applyUpdate);

    status = OrderBookEngineStatus.LIVE;
    console.log("🚀 Order book is LIVE now");
  };

  const buildView = (
    orderBook: OrderBookInternal | undefined,
    status: OrderBookEngineStatus,
    depth: number,
  ): OrderBookView => {
    if (!orderBook) {
      return { bids: [], asks: [], status };
    }

    const bids = Array.from(orderBook.bids.entries())
      .sort((a, b) => b[0] - a[0])
      .slice(0, depth);

    const asks = Array.from(orderBook.asks.entries())
      .sort((a, b) => a[0] - b[0])
      .slice(0, depth);

    return { bids, asks, status };
  };

  const notify = () => {
    const view = buildView(orderBook, status, depth);
    subscribers.forEach((cb) => cb(view));
  };

  const startNotifier = () => {
    notifyTimer = window.setInterval(notify, throttleMs);
  };

  const stopNotifier = () => {
    if (notifyTimer) clearInterval(notifyTimer);
    notifyTimer = null;
  };

  const start = async () => {
    if (ws) return;

    status = OrderBookEngineStatus.CONNECTING;

    ws = new WebSocket(
      `wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@depth`,
    );

    ws.onopen = async () => {
      status = OrderBookEngineStatus.BUFFERING;
      startNotifier();
      await getView();
    };

    ws.onclose = () => {
      stopNotifier();
      status = OrderBookEngineStatus.CLOSED;
    };

    ws.onerror = () => {
      stopNotifier();
      status = OrderBookEngineStatus.ERROR;
    };

    ws.onmessage = (event) => {
      const update: UpdateType = JSON.parse(event.data);
      console.log("Update received:", update);
      switch (status) {
        case OrderBookEngineStatus.CONNECTING:
        case OrderBookEngineStatus.BUFFERING:
        case OrderBookEngineStatus.SYNCING:
          buffer.push(update);
          sincronizeOrderBook();
          break;

        case OrderBookEngineStatus.LIVE:
          applyUpdate(update);
          break;

        case OrderBookEngineStatus.ERROR:
        case OrderBookEngineStatus.CLOSED:
          ws?.close();
          break;
      }
    };
  };

  const stop = () => {
    ws?.close();
    ws = null;
    stopNotifier();
    subscribers.clear();
  };

  const subscribe = (cb: Subscriber) => {
    subscribers.add(cb);
    cb(buildView(orderBook, status, depth));
    return () => {
      subscribers.delete(cb);
    };
  };

  return {
    start,
    stop,
    subscribe,
    getView: () => buildView(orderBook, status, depth),
    getStatus: () => status,
  };
};
