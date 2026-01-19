import { OrderBookView, OrderBookEngineStatus } from "@/app/types/engine_types";
import DepthRow from "./DepthRow";

type Props = {
  view: OrderBookView;
  symbol: string;
};

const statusColor = (status: OrderBookEngineStatus) => {
  switch (status) {
    case OrderBookEngineStatus.LIVE:
      return "text-green-500";
    case OrderBookEngineStatus.ERROR:
      return "text-red-500";
    default:
      return "text-yellow-500";
  }
};

export function OrderBook({ view, symbol }: Props) {
  const maxBidQty = Math.max(...view.bids.map(([, q]) => q), 1);
  const maxAskQty = Math.max(...view.asks.map(([, q]) => q), 1);

  return (
    <div className="w-full max-w-md rounded-xl bg-zinc-900 text-zinc-100 shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-700 px-4 py-2">
        <span className="font-semibold">{symbol}</span>
        <span className={`text-sm ${statusColor(view.status)}`}>
          ● {view.status}
        </span>
      </div>

      {/* Table */}
      <div className="grid grid-cols-2 text-sm font-mono">
        {/* Bids */}
        {/* Bids */}
        <div className="border-r border-zinc-700">
          <div className="px-4 py-2 text-green-400">Bids</div>

          {view.bids.map(([price, qty]) => (
            <DepthRow
              key={`bid-${price}`}
              price={price}
              size={qty}
              maxSize={maxBidQty}
              side="bid"
            />
          ))}
        </div>

        {/* Asks */}
        <div>
          <div className="px-4 py-2 text-red-400">Asks</div>

          {view.asks.map(([price, qty]) => (
            <DepthRow
              key={`ask-${price}`}
              price={price}
              size={qty}
              maxSize={maxAskQty}
              side="ask"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
