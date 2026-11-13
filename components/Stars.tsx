export default function Stars({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 5`} role="img" className="tracking-wider text-accent">
      {"★".repeat(rating)}
      <span className="text-rule">{"★".repeat(5 - rating)}</span>
    </span>
  );
}
