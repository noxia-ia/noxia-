"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { Icon, type IconName } from "@/components/ui/Icon";
import { LiveCreditBalance } from "@/components/dashboard/LiveCreditBalance";
import { SignOutButton } from "@/components/dashboard/SignOutButton";
import { ThemeToggle } from "@/components/shell/ThemeToggle";

export type ShellConversation = { id: string; title: string };
type Props = { userId: string; name: string; planLabel: string; credits: number; isAdmin: boolean; conversations: ShellConversation[]; children: ReactNode };

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/dashboard/creations", label: "Bibliothèque d’images", icon: "image" },
  { href: "/dashboard/creations?tab=conversation", label: "Historique", icon: "chat" },
  { href: "/dashboard/credits", label: "Crédit journalier", icon: "coin" },
  { href: "/dashboard/settings", label: "Paramètres", icon: "settings" },
];
