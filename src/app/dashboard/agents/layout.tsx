import { redirect } from "next/navigation";

// L'espace Agents est remplacé par la discussion centrale GLADYS.
// Les anciennes données restent conservées dans la base pendant la migration.
export default function LegacyAgentsLayout({ children }: { children: React.ReactNode }) {
  void children;
  redirect("/dashboard");
}
