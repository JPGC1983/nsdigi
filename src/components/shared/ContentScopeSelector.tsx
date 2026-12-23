import { useEffect, useId, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useUserTerritory } from "@/hooks/useMunicipios";
import { supabase } from "@/integrations/supabase/client";
import { defaultScopeFor, allowedScopesFor, SCOPE_LABELS, type ContentScope, type ScopeFields } from "@/lib/contentScope";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ContentScopeSelector({ onChange }: { onChange: (scope: ScopeFields | null) => void }) {
  const id = useId();
  const { roles, user } = useAuth();
  const { territoryProfile } = useUserTerritory();
  const initial = useMemo(() => defaultScopeFor(roles, territoryProfile), [roles, territoryProfile]);
  const allowed = allowedScopesFor(roles, territoryProfile);
  const [scope, setScope] = useState<ScopeFields | null>(null);
  useEffect(() => { setScope(initial); onChange(initial); }, [initial, onChange]);

  const { data: nuclei = [], isLoading, isError } = useQuery({
    queryKey: ["publication-territories", user?.id],
    enabled: !!user && !!initial,
    queryFn: async () => {
      const { data, error } = await supabase.from("nucleos_microrregionais").select("id, microregiao, urs").order("microregiao");
      if (error) throw error;
      return data ?? [];
    },
  });
  const reachable = nuclei.filter(n => !initial || initial.escopo === "global" ||
    (initial.escopo === "regional" && n.urs === initial.urs) ||
    (n.urs === initial.urs && n.microregiao === initial.microregiao));
  const regions = [...new Set(reachable.map(n => n.urs))].sort();
  const micros = reachable.filter(n => n.urs === scope?.urs);
  const { data: cities = [], isLoading: citiesLoading, isError: citiesError } = useQuery({
    queryKey: ["publication-cities", user?.id, scope?.urs, scope?.microregiao],
    enabled: scope?.escopo === "municipal" && !!scope.microregiao && !!scope.urs,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_municipios_safe", { urs_filter: scope?.urs ?? undefined, microregiao_filter: scope?.microregiao ?? undefined });
      if (error) throw error;
      return (data ?? []).filter(m => initial?.escopo !== "municipal" || m.id === initial.municipio_id);
    },
  });
  const change = (next: ScopeFields) => {
    setScope(next);
    const valid = next.escopo === "global" || (!!next.urs && (next.escopo === "regional" || (!!next.microregiao && (next.escopo === "microrregional" || !!next.municipio_id))));
    onChange(valid ? next : null);
  };
  if (!initial) return <p role="status" className="text-sm text-muted-foreground">Alcance indisponível: aguarde o carregamento ou solicite a vinculação territorial do seu perfil.</p>;
  return <fieldset className="space-y-3 border-t border-border pt-4">
    <legend className="text-sm font-medium text-foreground">Alcance da publicação</legend>
    <div className="space-y-1.5">
      <Label htmlFor={id}>Visibilidade</Label>
      <Select value={scope?.escopo ?? initial.escopo} onValueChange={(value: ContentScope) => change(value === initial.escopo ? initial : { escopo: value, urs: initial.urs, microregiao: initial.microregiao, municipio_id: null })}>
        <SelectTrigger id={id}><SelectValue /></SelectTrigger>
        <SelectContent>{allowed.map(s => <SelectItem key={s} value={s}>{SCOPE_LABELS[s]}</SelectItem>)}</SelectContent>
      </Select>
    </div>
    {scope && scope.escopo !== "global" && <div className="space-y-1.5">
      <Label htmlFor={`${id}-urs`}>Regional (URS)</Label>
      <Select value={scope.urs ?? ""} disabled={initial.escopo !== "global" || isLoading} onValueChange={urs => change({ ...scope, urs, microregiao: null, municipio_id: null })}>
        <SelectTrigger id={`${id}-urs`}><SelectValue placeholder="Selecione a regional" /></SelectTrigger>
        <SelectContent>{[...new Set([...regions, ...(initial.urs ? [initial.urs] : [])])].map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
      </Select>
    </div>}
    {scope && ["microrregional", "municipal"].includes(scope.escopo) && <div className="space-y-1.5">
      <Label htmlFor={`${id}-micro`}>NMSD / Microrregião</Label>
      <Select value={scope.microregiao ?? ""} disabled={!scope.urs || isLoading || initial.escopo === "microrregional" || initial.escopo === "municipal"} onValueChange={microregiao => change({ ...scope, microregiao, municipio_id: null })}>
        <SelectTrigger id={`${id}-micro`}><SelectValue placeholder="Selecione o NMSD" /></SelectTrigger>
        <SelectContent>{[...new Set([...micros.map(n => n.microregiao), ...(initial.microregiao ? [initial.microregiao] : [])])].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
      </Select>
    </div>}
    {scope?.escopo === "municipal" && <div className="space-y-1.5">
      <Label htmlFor={`${id}-city`}>Município</Label>
      <Select value={scope.municipio_id ?? ""} disabled={!scope.microregiao || citiesLoading} onValueChange={municipio_id => change({ ...scope, municipio_id })}>
        <SelectTrigger id={`${id}-city`}><SelectValue placeholder="Selecione o município" /></SelectTrigger>
        <SelectContent>{cities.map(m => <SelectItem key={m.id} value={m.id}>{m.municipio}</SelectItem>)}</SelectContent>
      </Select>
    </div>}
    {(isError || citiesError) && <p role="alert" className="text-sm text-destructive">Não foi possível carregar os territórios. Feche e tente novamente.</p>}
  </fieldset>;
}
