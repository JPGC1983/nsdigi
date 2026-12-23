import { useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUserTerritory } from "@/hooks/useMunicipios";
import { defaultScopeFor, type ScopeFields } from "@/lib/contentScope";

/** Campos de alcance territorial para gravar conteúdo novo (cursos, materiais, reuniões...). */
export const useContentScope = () => {
  const { roles } = useAuth();
  const { territoryProfile } = useUserTerritory();
  const getScopeFields = useCallback(
    (selected?: ScopeFields | null): ScopeFields => {
      const scope = selected === undefined ? defaultScopeFor(roles, territoryProfile ?? null) : selected;
      if (!scope || (scope.escopo !== "global" && (!scope.urs || (scope.escopo !== "regional" && (!scope.microregiao || (scope.escopo === "municipal" && !scope.municipio_id)))))) {
        throw new Error("Seu perfil ainda não tem território (município ou NMSD) definido. Peça ao Super Administrador para vincular.");
      }
      return scope;
    },
    [roles, territoryProfile],
  );
  return { getScopeFields };
};
