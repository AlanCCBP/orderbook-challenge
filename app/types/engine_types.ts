export enum OrderBookEngineStatus {
  CONNECTING = "CONNECTING",
  SYNCING = "SYNCING",
  BUFFERING = "BUFFERING",
  LIVE = "LIVE",
  CLOSED = "CLOSED",
  ERROR = "ERROR",
}

export type SnapshotType = {
  lastUpdateId: number;
  bids: [string, string][];
  asks: [string, string][];
};

export type UpdateType = {
  e: string; // Event type
  E: number; // Event time
  s: string; // Symbol
  U: number; // First update ID in event
  u: number; // Final update ID in event
  b: [string, string][]; // Bids to be updated
  a: [string, string][]; // Asks to be updated
};

export type OrderBookSide = Map<number, number>;

export type OrderBookInternal = {
  bids: OrderBookSide;
  asks: OrderBookSide;
  lastUpdateId: number;
};

export type OrderBookView = {
  bids: [number, number][];
  asks: [number, number][];
  status: OrderBookEngineStatus;
};

export type Subscriber = (view: OrderBookView) => void;
