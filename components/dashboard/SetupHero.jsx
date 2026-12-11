import Link from "next/link";
import { ArrowRight, Check, CreditCard, Lock, UserPlus } from "lucide-react";

/**
 * Shown instead of the welcome banner until the gym has its first member.
 *
 * Usage (render only after both counts have loaded, to avoid a flash):
 *   {memberCount === 0
 *     ? <SetupHero gymName={gym.name} planCount={planCount} />
 *     : <WelcomeHero />}
 *
 * Change the two hrefs to match your routes.
 */
export default function SetupHero({ gymName, planCount }) {
  const hasPlan = planCount > 0;

  const steps = [
    {
      title: "Create a membership plan",
      text: "Set the duration and fee, e.g. Monthly or Quarterly.",
      icon: CreditCard,
      href: "/plans",
      cta: "Create plan",
      done: hasPlan,
      locked: false,
    },
    {
      title: "Add your first member",
      text: hasPlan
        ? "Pick a plan and enter the member's details."
        : "Unlocks after you create a plan.",
      icon: UserPlus,
      href: "/members",
      cta: "Add member",
      done: false,
      locked: !hasPlan,
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#17211A] via-[#203326] to-[#304B32] p-6 text-white shadow-lg shadow-[#17211A]/10 sm:p-8 lg:p-10">
      <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/[0.04]" />
      <div className="absolute -bottom-32 right-12 h-72 w-72 rounded-full border-[35px] border-[#8BC34A]/10" />

      <div className="relative z-10">
      <p className="text-sm font-semibold text-[#c5e59f]">
        Step {hasPlan ? 2 : 1} of 2
      </p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
        {hasPlan ? "Plan ready. Now add a member." : `Let's set up ${gymName}`}
      </h1>
      <p className="mt-3 text-white/70">
        Every member joins on a plan, so plans come first.
      </p>

      <ol className="mt-8 grid gap-4 md:grid-cols-2">
        {steps.map((step, i) => {
          const Icon = step.done ? Check : step.locked ? Lock : step.icon;
          const active = !step.done && !step.locked;

          return (
            <li
              key={step.title}
              aria-current={active ? "step" : undefined}
              className={`rounded-2xl border p-6 ${
                active
                  ? "border-[#8bc34a] bg-white/10"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <div className={step.locked ? "opacity-50" : ""}>
                <Icon className="h-6 w-6 text-[#8bc34a]" aria-hidden />
                <h2 className="mt-4 text-lg font-semibold">
                  {i + 1}. {step.title}
                </h2>
                <p className="mt-1 text-sm text-white/70">{step.text}</p>
              </div>

              {active && (
                <Link
                  href={step.href}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8bc34a] px-5 py-3 font-semibold text-[#172019]"
                >
                  {step.cta} <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
              {step.done && (
                <p className="mt-5 text-sm font-semibold text-[#8bc34a]">Done</p>
              )}
            </li>
          );
        })}
      </ol>
      </div>
    </section>
  );
}