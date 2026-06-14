export function Section({ eyebrow, title, children, className = '' }) {
  return (
    <section className={className}>
      {eyebrow ? <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">{eyebrow}</p> : null}
      {title ? <h2 className="mt-2 text-3xl font-bold text-white md:text-4xl">{title}</h2> : null}
      {children}
    </section>
  );
}

export function StatCard({ label, value, detail }) {
  return (
    <article className="glass-panel rounded-lg p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
      <p className="mt-2 text-sm text-blue-200">{detail}</p>
    </article>
  );
}
