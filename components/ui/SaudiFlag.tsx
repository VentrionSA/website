/**
 * The flag of the Kingdom of Saudi Arabia, shown small beside "Based in the Kingdom of
 * Saudi Arabia": where Ventrion is from, never a mark of its own. Drawn upright, never
 * mirrored or recoloured (public/flags/sa.svg, from the flag-icons set, MIT).
 */
export function SaudiFlag({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/flags/sa.svg"
      alt="Flag of the Kingdom of Saudi Arabia"
      width={24}
      height={16}
      className={`inline-block aspect-[3/2] h-[0.9em] w-auto object-cover align-[-0.08em] shadow-[0_0_0_0.5px_rgb(24_67_53/0.25)] ${className}`}
    />
  );
}
