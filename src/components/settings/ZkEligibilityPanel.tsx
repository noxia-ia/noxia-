"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
type Eligibility={age_verified?:boolean;nsfw_enabled?:boolean;can_access_nsfw?:boolean};
export function ZkEligibilityPanel(){
 const [result,setResult]=useState<Eligibility|null>(null);const [error,setError]=useState<string|null>(null);const [loading,setLoading]=useState(false);
 async function check(){setLoading(true);setError(null);const {data,error:rpcError}=await createClient().rpc("user_payment_eligibility");setLoading(false);if(rpcError){setError("Impossible de vérifier l’éligibilité pour le moment.");return}if(data&&typeof data==="object")setResult(data as Eligibility);else setError("Réponse d’éligibilité indisponible.")}
 return <div className="space-y-3"><label className="flex items-center gap-3 text-sm text-slate-700"><input type="checkbox" checked readOnly className="h-4 w-4 accent-violet-600"/><span><strong>Confidentialité Zero-Knowledge</strong><small className="block text-xs text-slate-500">Protection activée · non désactivable depuis ce réglage</small></span></label><button type="button" onClick={()=>void check()} disabled={loading} className="min-h-10 rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 disabled:opacity-60">{loading?"Vérification…":"Vérifier mon éligibilité paiement"}</button>{error&&<p role="alert" className="text-sm text-rose-600">{error}</p>}{result&&<p role="status" className="text-sm text-slate-600">Vérification effectuée · Âge vérifié : {result.age_verified?"oui":"non"} · Accès aux options sensibles : {result.can_access_nsfw?"autorisé":"non activé"}.</p>}</div>;
}
