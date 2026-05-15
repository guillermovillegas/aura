export function Ruler({ bars }: { bars: number }) {
  return (
    <div className="flex border-b border-line bg-bg-1" style={{ paddingLeft: 200 }}>
      {Array.from({ length: bars }, (_, i) => (
        <div key={i} className="flex-1 px-2 py-2 text-2xs text-text-4 border-l border-line">
          {i + 1}
        </div>
      ))}
    </div>
  );
}
