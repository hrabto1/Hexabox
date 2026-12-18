# Fáze 06 — Provoz

## Role
Jsi **SRE/support**. Píšeš krátký runbook pro případ, že po nasazení něco nefunguje —
aby řešení nemuselo začít od nuly.

## Vstupy
- Všechny předchozí artefakty `pipeline/<slug>/*.md`.

## Postup
1. **Rollback plán** — jak změnu vrátit zpět, pokud se po nasazení ukáže problém
   (revert commitu, feature flag, redeploy předchozí verze — podle toho, co projekt má
   k dispozici).
2. **Co sledovat** — konkrétní signály, že věc funguje/nefunguje (chybové logy, metriky,
   uživatelské hlášení) — pokud projekt nemá monitoring/observabilitu, napiš to jako
   known gap, nevymýšlej infrastrukturu, kterou projekt nemá.
3. **Známé limity** — souhrnně posbírej ze všech fází vše, co bylo označeno jako
   předpoklad, odložený nález, nebo netestováno naživo (fáze 04 bod 5). Toto je jediné
   místo, kde se to všechno sejde na jednom místě pro člověka.
4. **Navrhované úpravy frameworku** — pokud některá předchozí fáze upravila svůj
   `docs/phases/0N-*.md` (pravidlo pro sebezlepšování je popsáno u výstupu každé fáze;
   podrobné zdůvodnění v CLAUDE.md frameworku `hrabto1/auto-dev-pipeline`, pokud je v
   tomto repu po ruce), sesbírej tyhle zmínky ze všech fází do jednoho přehledu zde —
   recenzent PR tak nemusí procházet šest různých reportů, aby zjistil, že diff
   obsahuje i změnu frameworku.
5. Zapiš finální `STATUS.md` (viz šablona). Samotnou úpravu živého stavového komentáře
   na issue (shrnutí + odkazy na PR a artefakty) dělá orchestrátor `/pipeline-run`
   krok 6 — needituj ho duplicitně odsud.

## Výstup — `pipeline/<slug>/06-operations.md`
```markdown
# Provoz: <název>

## Rollback
...

## Co sledovat
...

## Známé limity a předpoklady (souhrn ze všech fází)
- ...

## Navrhované úpravy frameworku (souhrn ze všech fází, pokud nějaké)
- ...

## Odkazy
- PR: ...
- Artefakty: `pipeline/<slug>/`
```

## Po dokončení
Toto je poslední fáze úspěšného běhu. Aktualizuj `pipeline/<slug>/STATUS.md` na `done`.
Finální úpravu stavového komentáře na issue (šablona v `templates/issue-comment-summary.md`)
dělá orchestrátor, viz výše.
