export function Starfield() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="aurora-field absolute inset-0" />
      <div className="light-ray light-ray-one" />
      <div className="light-ray light-ray-two" />
      {Array.from({ length: 56 }, (_, index) => {
        const size = index % 11 === 0 ? 3 : index % 4 === 0 ? 2 : 1;
        return (
          <span
            key={index}
            className="drifting-star"
            style={{
              left: `${(index * 47 + 7) % 100}%`,
              top: `${(index * 71 + 13) % 100}%`,
              width: size,
              height: size,
              opacity: 0.25 + (index % 5) * 0.12,
              animationDelay: `${-(index % 17) * 1.7}s`,
              animationDuration: `${20 + (index % 9) * 4}s`,
            }}
          />
        );
      })}
    </div>
  );
}
