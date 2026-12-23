#!/usr/bin/env python3
"""Valida las fichas de catalog/ y regenera CATALOG.md y .claude-plugin/marketplace.json.

Uso:
  python3 scripts/catalogo.py           # valida y regenera
  python3 scripts/catalogo.py --check   # valida y falla si los generados no están al día (CI)
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
CATALOG_DIR = ROOT / "catalog"
CATALOG_MD = ROOT / "CATALOG.md"
MARKETPLACE = ROOT / ".claude-plugin" / "marketplace.json"

TIPOS = {"propia", "publica", "fork"}
ESTADOS = ["inventariada", "en-revision", "revisada", "aprobada", "rechazada", "retirada"]
PUERTAS = ["origen_licencia", "lectura_seguridad", "funciona", "caso_real", "calidad"]
VALORES_PUERTA = {"pasa", "falla", "pendiente", "n/a"}
REQUERIDOS = ["id", "nombre", "descripcion", "tipo", "origen", "licencia", "componentes",
              "estado", "puertas", "revisiones"]
SHA_RE = re.compile(r"^[0-9a-f]{40}$")
ICONO = {"pasa": "✅", "falla": "❌", "pendiente": "⏳", "n/a": "➖"}


def validar_commit_propio(id_, commit):
    """La revisión vale para un commit: si el código cambió después, hay que revisar otra vez."""
    if not SHA_RE.match(commit):
        return ["origen.commit debe ser un sha de 40 caracteres para estar revisada o aprobada"]
    r = subprocess.run(["git", "diff", "--quiet", commit, "--", f"plugins/{id_}"], cwd=ROOT,
                       capture_output=True, text=True)
    if r.returncode == 1:
        return [f"plugins/{id_} cambió desde el commit revisado {commit[:7]}"]
    if r.returncode:
        return [f"no se pudo comparar con {commit[:7]}: {r.stderr.strip()}"]
    return []


def validar(path, f):
    err = []
    for k in REQUERIDOS:
        if k not in f:
            err.append(f"falta el campo '{k}'")
    if err:
        return err
    if f["id"] != path.stem:
        err.append(f"id '{f['id']}' no coincide con el archivo '{path.name}'")
    if f["tipo"] not in TIPOS:
        err.append(f"tipo '{f['tipo']}' no es uno de {sorted(TIPOS)}")
    if f["estado"] not in ESTADOS:
        err.append(f"estado '{f['estado']}' no es uno de {ESTADOS}")
    puertas = f["puertas"] or {}
    for p in PUERTAS:
        if puertas.get(p) not in VALORES_PUERTA:
            err.append(f"puerta '{p}' = {puertas.get(p)!r}, debe ser uno de {sorted(VALORES_PUERTA)}")
    origen, lic = f["origen"] or {}, f["licencia"] or {}
    if not lic.get("spdx"):
        err.append("licencia.spdx vacía")
    if f["tipo"] != "propia":
        if not SHA_RE.match(str(origen.get("commit", ""))):
            err.append("origen.commit debe ser un sha de 40 caracteres en skills públicas y forks")
        if not origen.get("repo"):
            err.append("origen.repo vacío")
    for u in f.get("demos") or []:
        if not str(u).startswith("https://"):
            err.append(f"la demo '{u}' debe ser una URL https")
    for r in f["revisiones"] or []:
        if not (ROOT / r).is_file():
            err.append(f"la revisión '{r}' no existe")
    if f["estado"] in ("revisada", "aprobada"):
        for p in PUERTAS[:3]:
            if puertas.get(p) not in ("pasa", "n/a"):
                err.append(f"estado '{f['estado']}' exige la puerta '{p}' en pasa")
        if not f["revisiones"]:
            err.append(f"estado '{f['estado']}' exige al menos un informe en revisiones")
    if f["tipo"] == "propia" and f["estado"] in ("revisada", "aprobada"):
        err += validar_commit_propio(f["id"], str(origen.get("commit", "")))
    if f["estado"] == "aprobada":
        for p in PUERTAS:
            if puertas.get(p) not in ("pasa", "n/a"):
                err.append(f"el sello exige la puerta '{p}' en pasa (está en {puertas.get(p)!r})")
        if not lic.get("redistribuible"):
            err.append("una skill aprobada se distribuye: la licencia debe permitir redistribución")
        if f["tipo"] == "propia" and not (ROOT / "plugins" / f["id"]).is_dir():
            err.append(f"falta plugins/{f['id']}/ para una skill propia aprobada")
    return err


def entrada_marketplace(f):
    o = f["origen"]
    e = {"name": o.get("plugin") or f["id"], "description": f["descripcion"], "license": f["licencia"]["spdx"]}
    if o.get("version"):
        e["version"] = str(o["version"])
    if f["tipo"] == "propia":
        e["source"] = f"./plugins/{f['id']}"
        return e
    repo = o["repo"].rstrip("/").removesuffix(".git")
    ruta = (o.get("ruta") or ".").strip("/")
    if repo.startswith("https://github.com/") and ruta in ("", "."):
        e["source"] = {"source": "github", "repo": repo.removeprefix("https://github.com/"),
                       "sha": o["commit"]}
    else:
        e["source"] = {"source": "git-subdir", "url": repo, "path": ruta, "sha": o["commit"]}
    e["author"] = {"name": o.get("autor", "")}
    e["homepage"] = repo
    return e


def generar(fichas):
    filas = []
    for f in sorted(fichas, key=lambda f: (ESTADOS.index(f["estado"]), f["id"])):
        sello = "🏅" if f["estado"] == "aprobada" else ""
        puertas = " ".join(ICONO[f["puertas"][p]] for p in PUERTAS)
        informe = f["revisiones"][-1] if f["revisiones"] else ""
        enlace = f"[informe]({informe})" if informe else ""
        demos = " ".join(f"[demo]({u})" for u in f.get("demos") or [])
        filas.append(f"| [{f['id']}](catalog/{f['id']}.yaml) {sello} | {f['tipo']} | "
                     f"{f['licencia']['spdx']} | `{f['estado']}` | {puertas} | {enlace} | {demos} |")
    md = ("# Catálogo\n\n"
          "Generado por `scripts/catalogo.py` a partir de `catalog/*.yaml`. No editar a mano.\n\n"
          "Puertas, en orden: origen y licencia · lectura y seguridad · funciona · caso real · "
          "calidad. ✅ pasa · ⏳ pendiente · ❌ falla · ➖ no aplica. 🏅 = the-pana-approved.\n\n"
          "| Skill | Tipo | Licencia | Estado | Puertas | Revisión | Demos |\n"
          "| --- | --- | --- | --- | --- | --- | --- |\n" + "\n".join(filas) + "\n")
    mkt = {
        "$schema": "https://anthropic.com/claude-code/marketplace.schema.json",
        "name": "the-pana-approved",
        "description": "Skills revisadas y aprobadas por the-pana. Generado desde catalog/; no editar a mano.",
        "owner": {"name": "thepanadev", "url": "https://github.com/thepanadev"},
        "plugins": [entrada_marketplace(f) for f in sorted(fichas, key=lambda f: f["id"])
                    if f["estado"] == "aprobada"],
    }
    return md, json.dumps(mkt, indent=2, ensure_ascii=False) + "\n"


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()

    fichas, errores = [], []
    for path in sorted(CATALOG_DIR.glob("*.yaml")):
        f = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        e = validar(path, f)
        errores += [f"{path.relative_to(ROOT)}: {x}" for x in e]
        if not e:
            fichas.append(f)
    if errores:
        print("\n".join(errores), file=sys.stderr)
        sys.exit(1)

    md, mkt = generar(fichas)
    salidas = {CATALOG_MD: md, MARKETPLACE: mkt}
    if args.check:
        viejos = [p for p, c in salidas.items()
                  if not p.exists() or p.read_text(encoding="utf-8") != c]
        if viejos:
            print("Desactualizado, ejecuta python3 scripts/catalogo.py: "
                  + ", ".join(str(p.relative_to(ROOT)) for p in viejos), file=sys.stderr)
            sys.exit(1)
    else:
        for p, c in salidas.items():
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(c, encoding="utf-8")
    print(f"{len(fichas)} fichas válidas, "
          f"{sum(f['estado'] == 'aprobada' for f in fichas)} con sello.")


if __name__ == "__main__":
    main()
