const stats = [
  '15+ YEARS TEACHING',
  'HIGHEST A PASSES IN BADULLA DISTRICT',
  'A/L ANSWER SCRIPT EXAMINER',
  '2027 A/L REVISION & THEORY',
  '2028 A/L NEW BATCHES'
];

export default function StatsMarquee() {
  const items = [...stats, ...stats]; // duplicate for seamless loop
  return (
    <div className="mt-8 bg-ink text-white overflow-hidden">
      <div className="flex whitespace-nowrap marquee py-3.5 text-[12px] md:text-[13px] tracking-[0.14em] font-bold">
        {items.map((s, i) => (
          <span key={i} className="mx-6 flex items-center gap-2">
            <span className="w-2 h-2 bg-brand rounded-full" /> {s}
          </span>
        ))}
      </div>
    </div>
  );
}
