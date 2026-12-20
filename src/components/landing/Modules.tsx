import { modules } from "@/modules/registry";
import { ModuleCard } from "@/components/ui/ModuleCard";
export function Modules() {
 return <section id="fonctionnalites" className="gladys-landing-modules"><div className="gladys-section-intro"><span className="gladys-eyebrow">Un univers de possibilités</span><h2>Tout commence par une idée.</h2><p>Les bons outils, réunis dans un espace simple et intuitif pour transformer tes idées en réalisations.</p></div>
  <div id="agents" className="gladys-landing-module-grid">{modules.map(m => <ModuleCard key={m.id} m={m} linked={false} />)}</div><div className="gladys-modules-footnote">Et de nouvelles possibilités arrivent régulièrement.</div></section>;
}