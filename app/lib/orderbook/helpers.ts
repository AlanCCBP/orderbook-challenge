import { OrderBookInternal } from "@/app/types/engine_types";

export const getTopAsks = (orderBook: OrderBookInternal, limit = 20) =>
  Array.from(orderBook.asks.entries())
    .sort((a, b) => a[0] - b[0])
    .slice(0, limit);

export const getTopBids = (orderBook: OrderBookInternal, limit = 20) =>
  Array.from(orderBook.bids.entries())
    .sort((a, b) => b[0] - a[0])
    .slice(0, limit);
