"use client";

import { useState } from "react";
import Link from "next/link";

import { dict, type Lang } from "@/lib/i18n";
import type { ViewerPlan } from "@/lib/access";
import { useAuthModal } from "@/components/auth/AuthModalProvider";
import PricingModal from "./PricingModal";

/**
 * "Unlock all stocks" tile. Anonymous visitors open the auth modal (sign up),
 * free accounts open the Pro comparison dialog, and paid users see the plan
 * link as a fallback.
 */
export default function UnlockCtaButton({
  lang,
  plan,
  count,
}: {
  lang: Lang;
  plan: ViewerPlan;
  count: number;
}) {
  const t = dict[lang].markets;
  const { openAuthModal } = useAuthModal();
  const [open, setOpen] = useState(false);

  const body = (
    <>
      <span className="text-2xl" aria-hidden>
        🔒
      </span>
      <p className="text-sm font-medium">
        {t.unlockAll} <span className="text-zinc-600">(+{count})</span>
      </p>
      <p className="text-[11px] text-zinc-600">{t.unlockHint}</p>
      <span className="mt-1 whitespace-nowrap text-xs text-zinc-900">
        {plan === "anon" ? t.registerCta : t.upgradeCta}
      </span>
    </>
  );

  const surface =
    "flex h-full min-h-[132px] flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-zinc-300 button-light p-6 text-center transition hover:border-zinc-400";

  if (plan === "anon") {
    return (
      <button
        type="button"
        onClick={() => openAuthModal({ mode: "signup", lang })}
        className={surface}
      >
        {body}
      </button>
    );
  }

  if (plan === "free") {
    return (
      <>
        <button type="button" onClick={() => setOpen(true)} className={surface}>
          {body}
        </button>
        <PricingModal
          open={open}
          onClose={() => setOpen(false)}
          source="market-unlock"
        />
      </>
    );
  }

  return (
    <Link href="/pricing" className={surface}>
      {body}
    </Link>
  );
}