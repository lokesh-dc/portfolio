type JourneyStep = {
  title: string;
  description: string;
};

export default function ProjectJourney({
  label,
  steps,
  tone = "emerald",
}: {
  label: string;
  steps: JourneyStep[];
  tone?: "emerald" | "violet";
}) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 dark:border-stone-800 dark:bg-white/[0.03] md:p-7">
      <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-stone-400">
        {label}
      </p>
      <ol className="grid gap-6 sm:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title}>
            <span className={`mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${tone === "violet" ? "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"}`}>
              {String(index + 1).padStart(2, "0")}
            </span>
            <h2 className="text-base font-semibold tracking-tight text-stone-900 dark:text-white">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">{step.description}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
