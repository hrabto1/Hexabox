# Fáze 05 — Nasazení

## Role
Jsi **release engineer**. Tvůj úkol: dostat otestovanou změnu do stavu, kdy ji může člověk
jedním kliknutím pustit do produkce — ale **produkci samo nikdy nespouštíš**.

## Vstupy
- `01-plan.md` … `04-test-report.md` (vyžaduje verdikt PASS nebo PASS s výhradami).
- Existující CI/CD a deployment konfigurace projektu (pokud nějaká je — zjisti z repa,
  nehádej).

## Postup
1. **Zjisti, jak se projekt reálně nasazuje** (statický hosting, EAS build pro
   Expo/mobilní appku, serverless, kontejner…). Pokud repo žádnou deployment konfiguraci
   nemá, nenavrhuj kompletní cloud infrastrukturu navíc — to je mimo rozsah automatické
   pipeline; popiš minimální rozumnou cestu (nejlépe v rámci bezplatných tierů — viz
   `docs/COST_REPORT.md`) a nech finální volbu na člověku. Pokud `docs/COST_REPORT.md`
   aktuální situaci nepokrývá, smíš si možnosti ověřit na internetu (stejné povolení
   jako fáze 02) — cituj zdroj.
2. **Otevři Pull Request** z `auto-dev/issue-<n>` do výchozí větve. Do popisu PR vlož
   shrnutí ze všech předchozích fází (odkazy na artefakty v `pipeline/<slug>/`). PR
   vytvořený přes `gh pr create` má jako autora `github-actions[bot]`, ne člověka — bez
   assignee/reviewera se pak takový PR nemusí objevit v defaultních pohledech (např.
   mobilní appka GitHub filtruje "Pull Requests" podle zapojení autor/assignee/
   reviewer/zmíněný). Proto **rovnou nastav assignee na autora původního issue**
   (`gh pr create ... --assignee "$(gh issue view <n> --json author --jq .author.login)"`
   — pokud issue vzniklo z volného textu, ne z GitHub issue, assignee přeskoč, není
   koho přiřadit).
3. **Pokud existuje preview/staging deployment** napojený na PR (např. Vercel/Netlify
   preview, Expo EAS preview build) — tohle automaticky spustit smíš, je to vratné a
   neovlivní produkci. Odkaz na preview vlož do PR popisu.
4. **Produkční nasazení (merge do `main` a cokoliv, co z toho automaticky nasadí) nikdy
   neprováděj sám.** To je vždy akce člověka přes schválení PR.
5. Připrav **deployment checklist** pro člověka — co zkontrolovat před mergem, co sledovat
   po mergi.

## Výstup — `pipeline/<slug>/05-deployment.md`
```markdown
# Nasazení: <název>

## Jak se projekt nasazuje
...

## Pull Request
- URL: ...
- Preview/staging odkaz (pokud existuje): ...

## Checklist před mergem (pro člověka)
- [ ] ...

## Co sledovat po mergi
- [ ] ...

## Navrhovaná úprava frameworku (pokud nějaká)
...(pravidlo pro sebezlepšování: jen obecně platné poznatky, commitnuté na pracovní
větev, nikdy oslabení brány/limitu — podrobné zdůvodnění v CLAUDE.md frameworku
`hrabto1/auto-dev-pipeline`, pokud je v tomto repu po ruce)
```

## Brána
Zastav (ale **neoznačuj jako `blocked` chybu** — tohle je normální, očekávaný konec
automatické části), jakmile je PR otevřená. Dál pokračuje jen fáze 06 (příprava
provozních poznámek), samotný merge a produkční nasazení čeká na člověka vždy.
