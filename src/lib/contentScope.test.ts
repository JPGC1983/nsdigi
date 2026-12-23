import { describe, it, expect } from "vitest";
import { defaultScopeFor, allowedScopesFor } from "./contentScope";

describe("defaultScopeFor", () => {
  it("admin publica para todo o estado", () => {
    expect(defaultScopeFor(["admin"], { perfil_territorio: "nsd_microrregional", microregiao: "X" })?.escopo).toBe("global");
  });

  it("coordenador de NMSD publica para a própria microrregião", () => {
    const s = defaultScopeFor(["coordenador"], { perfil_territorio: "nsd_microrregional", microregiao: "BOCAIÚVA", urs: "Montes Claros" });
    expect(s).toEqual({ escopo: "microrregional", urs: "Montes Claros", microregiao: "BOCAIÚVA", municipio_id: null });
  });

  it("perfil de URS publica para a regional", () => {
    expect(defaultScopeFor(["coordenador"], { perfil_territorio: "grs", urs: "Uberaba" })).toEqual({
      escopo: "regional", urs: "Uberaba", microregiao: null, municipio_id: null,
    });
  });

  it("perfil municipal publica para o próprio município", () => {
    const s = defaultScopeFor(["moderador"], { perfil_territorio: "municipal", municipio_id: "m1", microregiao: "M", urs: "U" });
    expect(s?.escopo).toBe("municipal");
    expect(s?.municipio_id).toBe("m1");
  });

  it("admin sem território publica para todo o estado", () => {
    expect(defaultScopeFor(["admin"], null)?.escopo).toBe("global");
  });

  it("não admin sem território não pode publicar", () => {
    expect(defaultScopeFor(["coordenador"], null)).toBeNull();
    expect(defaultScopeFor(["moderador"], { perfil_territorio: null })).toBeNull();
  });

  it("Super Administrador sem vínculo pode escolher qualquer alcance", () => {
    expect(allowedScopesFor(["admin"], null)).toEqual(["global", "regional", "microrregional", "municipal"]);
  });

  it("regional só pode escolher regional e territórios descendentes", () => {
    expect(allowedScopesFor(["coordenador"], { perfil_territorio: "grs", urs: "Uberaba" })).toEqual(["regional", "microrregional", "municipal"]);
  });

  it("NMSD não pode escolher alcance estadual ou regional", () => {
    expect(allowedScopesFor(["coordenador"], { perfil_territorio: "nsd_microrregional", urs: "Montes Claros", microregiao: "BOCAIÚVA" })).toEqual(["microrregional", "municipal"]);
  });

  it("municipal só pode escolher alcance municipal", () => {
    expect(allowedScopesFor(["moderador"], { perfil_territorio: "municipal", urs: "U", microregiao: "M", municipio_id: "m1" })).toEqual(["municipal"]);
  });

  it("territórios incompletos não geram alcance válido", () => {
    expect(defaultScopeFor(["coordenador"], { perfil_territorio: "grs" })).toBeNull();
    expect(defaultScopeFor(["coordenador"], { perfil_territorio: "nsd_microrregional", urs: "U" })).toBeNull();
    expect(defaultScopeFor(["moderador"], { perfil_territorio: "municipal", urs: "U", microregiao: "M" })).toBeNull();
  });
});
