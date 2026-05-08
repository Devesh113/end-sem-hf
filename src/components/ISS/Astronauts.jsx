export default function Astronauts({ astronauts }) {
  if (!astronauts) {
    return (
      <div className="p-4 rounded-2xl bg-dark-card dark:bg-dark-card light:bg-light-card border border-dark-border dark:border-dark-border light:border-light-border">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-dark-border rounded w-1/2" />
          <div className="h-3 bg-dark-border rounded w-3/4" />
          <div className="h-3 bg-dark-border rounded w-2/3" />
        </div>
      </div>
    );
  }

  // Group by craft
  const grouped = {};
  astronauts.people.forEach(p => {
    if (!grouped[p.craft]) grouped[p.craft] = [];
    grouped[p.craft].push(p.name);
  });

  return (
    <div className="p-4 rounded-2xl bg-dark-card dark:bg-dark-card light:bg-light-card border border-dark-border dark:border-dark-border light:border-light-border">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-dark-text dark:text-dark-text light:text-light-text flex items-center gap-2">
          <span>👨‍🚀</span> People in Space
        </h3>
        <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-accent/20 text-accent animate-pulse-glow">
          {astronauts.number}
        </span>
      </div>

      <div className="space-y-3">
        {Object.entries(grouped).map(([craft, names]) => (
          <div key={craft}>
            <p className="text-[10px] uppercase tracking-wider text-dark-text-secondary dark:text-dark-text-secondary light:text-light-text-secondary mb-1.5 flex items-center gap-1">
              {craft === 'ISS' ? '🛰️' : '🚀'} {craft}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {names.map(name => (
                <span
                  key={name}
                  className="px-2 py-0.5 text-[11px] rounded-md bg-dark-surface dark:bg-dark-surface light:bg-light-bg text-dark-text dark:text-dark-text light:text-light-text border border-dark-border/30 dark:border-dark-border/30 light:border-light-border"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
