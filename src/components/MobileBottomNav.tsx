"use client";

import { Activity, Calculator, Camera, Crown, Flame } from "lucide-react";

interface MobileBottomNavProps {
  spinsAvailable: number;
}

const ITEMS = [
  { href: "#tripulacion", label: "Wanted", icon: Flame },
  { href: "#probador-ia", label: "IA Lab", icon: Camera },
  { href: "#club-fidelidad", label: "Club VIP", icon: Crown, highlight: true },
  { href: "#mapa-haki", label: "Haki", icon: Activity },
  { href: "#cotizador", label: "Cotizar", icon: Calculator },
];

export function MobileBottomNav({ spinsAvailable }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navegación rápida móvil"
      className="lg:hidden fixed bottom-2.5 inset-x-3 z-40"
    >
      <div className="mx-auto max-w-md rounded-2xl bg-[#0D0E18]/92 backdrop-blur-xl border border-purple-500/30 shadow-[0_14px_40px_rgba(0,0,0,0.85)] px-2 py-1.5 grid grid-cols-5 gap-1">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-bold transition-colors ${
                item.highlight
                  ? "text-amber-300 bg-amber-400/10"
                  : "text-zinc-300 hover:text-white active:bg-white/10"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
              {item.highlight && spinsAvailable > 0 && (
                <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              )}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
