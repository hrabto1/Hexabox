<!-- Šablona finálního komentáře na issue. {{...}} nahraď skutečnými hodnotami. -->

## 🤖 AutoDev Pipeline — {{stav: Hotovo ✅ / Zastaveno ⛔ / Selhalo ❌}}

{{jedna věta shrnutí výsledku}}

**Pull Request:** {{odkaz, nebo "zatím žádná — viz důvod níže"}}

| Fáze | Výsledek |
|---|---|
| 01 Plánování | {{✅/⛔ + jedna věta}} |
| 02 Architektura | {{✅/⛔ + jedna věta}} |
| 03 Implementace | {{✅/⛔ + jedna věta}} |
| 04 Testování | {{✅/⛔ + jedna věta, verdikt}} |
| 05 Nasazení | {{✅/⛔ + jedna věta}} |
| 06 Provoz | {{✅/⛔ + jedna věta}} |

{{pokud blocked: co přesně pipeline potřebuje od člověka, co nejkonkrétněji}}

<details>
<summary>Artefakty jednotlivých fází</summary>

- [Plán](../blob/{{branch}}/pipeline/{{slug}}/01-plan.md)
- [Architektura](../blob/{{branch}}/pipeline/{{slug}}/02-architecture.md)
- [Implementace](../blob/{{branch}}/pipeline/{{slug}}/03-implementation.md)
- [Testovací report](../blob/{{branch}}/pipeline/{{slug}}/04-test-report.md)
- [Nasazení](../blob/{{branch}}/pipeline/{{slug}}/05-deployment.md)
- [Provoz](../blob/{{branch}}/pipeline/{{slug}}/06-operations.md)

</details>

*Vygenerováno automaticky, bez lidského zásahu. Zkontroluj PR před mergem.*
