export default function StaticPage({ title, eyebrow, children }) {
  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">{eyebrow}</p>
      <h1 className="mt-3 text-4xl font-black text-white md:text-5xl">{title}</h1>
      <div className="glass-panel mt-8 rounded-lg p-6 text-slate-300">{children}</div>
    </div>
  );
}
