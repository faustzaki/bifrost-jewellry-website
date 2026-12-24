import { type Piece, fromPrice } from "@/lib/catalog";
import { formatIDR, formatUSD } from "@/lib/money";

export function FromPrice({ piece }: { piece: Piece }) {
  const { idr, usd } = fromPrice(piece);
  return (
    <p className="tabular-nums">
      {piece.prices.length > 1 && "From "}
      {formatIDR(idr)}
      <span className="ml-3">{formatUSD(usd)}</span>
    </p>
  );
}
