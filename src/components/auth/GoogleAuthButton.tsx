"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export function GoogleAuthButton({signup=false}:{signup?:boolean}){
 const [error,setError]=useState<string|null>(null);const [loading,setLoading]=useState(false);
 async function start(){
  setError(null);
  if(signup){
   const form=document.querySelector<HTMLFormElement>("form");
   if(!form){setError("Formulaire indisponible.");return}
   const data=new FormData(form);
   const dob=["dobYear","dobMonth","dobDay"].map(key=>String(data.get(key)??"").trim());
   if(data.get("privacyZk")!=="on"||data.get("ageConfirm")!=="on"){setError("Accepte la notice de confidentialité et confirme ton âge avant de continuer.");return}
   if(dob.some(value=>!value)){setError("Renseigne ta date de naissance avant de continuer.");return}
  }
  setLoading(true);
  const {error:authError}=await createClient().auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin+"/auth/callback"}});
  setLoading(false);
  if(authError)setError("Connexion Google indisponible. Réessaie plus tard.");
 }
 return <div className="space-y-2"><button type="button" onClick={()=>void start()} disabled={loading} className="flex min-h-11 w-full items-center justify-center gap-3 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"><span aria-hidden="true" className="font-bold text-base">G</span>{loading?"Redirection…":"Continuer avec Google"}</button>{error&&<p role="alert" className="text-xs text-rose-600">{error}</p>}</div>;
}
