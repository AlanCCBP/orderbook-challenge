type Props = {
  price: number;
  size: number;
  maxSize: number;
  side: "bid" | "ask";
};

export default function DepthRow({ price, size, maxSize, side }: Props) {
  const width = Math.max((size / maxSize) * 100, 2);

  return (
    <div className="relative px-4 py-1 font-mono text-sm">
      <div
        className={`absolute inset-y-0 ${
          side === "bid" ? "left-0 bg-green-500/20" : "right-0 bg-red-500/20"
        }`}
        style={{ width: `${width}%` }}
      />

      <div className="relative flex justify-between">
        <span>{price.toFixed(2)}</span>
        <span>{size.toFixed(4)}</span>
      </div>
    </div>
  );
}
