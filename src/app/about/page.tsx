import Image from "next/image";
import Link from "next/link";
export const metadata = { title: "À propos de Gladys — HUMAN AI", description: "Découvrez Gladys HUMAN AI." };
export default function AboutPage() {
 return <main className="mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col items-center justify-center px-6 py-14 text-center">
  <Image src="/brand/gladys-human-ai.svg" alt="Gladys HUMAN AI" width={132} height={132} priority />
  <p className="mt-5 text-xs font-semibold tracking-[.28em] text-violet-500">HUMAN AI</p>
  <h1 className="mt-3 text-3xl font-semibold text-noxia-silver">Gladys, l’intelligence qui avance avec vous.</h1>
  <p className="mt-4 max-w-xl leading-7 text-noxia-ash">Gladys est votre espace pour réfléchir, apprendre, créer et transformer vos idées en projets. Une expérience conçue pour rester claire, utile et accessible.</p>
  <Link href="/dashboard" className="mt-8 inline-flex min-h-11 items-center rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white">Revenir à Gladys</Link>
 </main>;
}
