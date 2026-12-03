# Bibliothek: Herkunft der Artikel

Die Artikel stammen aus der Reihe „KI im Wiki“ des Lern-Wikis
(Ordner `KI-Anfänger_bis_Nerd_Die_Sammlung`). Sie sind hier als eigene Kopie
eingebaut und werden unabhängig vom Wiki gepflegt.

* Quelle: Lern-Wiki, Commit `1a4f37d` (29.10.2026), inhaltsgleich mit dem
  öffentlichen Lern-Wiki, Commit `8f56a04`
* Übernommen am: 03.12.2026
* Lizenz der Texte: CC BY-SA 4.0 wie im Lern-Wiki

| Datei | Original im Wiki |
|---|---|
| `A2_Kontext_ist_alles.md` | `0.2_Aufbau_Track_KI_in_Lernen_Arbeiten_einbauen/A2_Kontext_ist_alles.md` |
| `A5_Code_mit_KI.md` | `0.2_Aufbau_Track_KI_in_Lernen_Arbeiten_einbauen/A5_Code_mit_KI.md` |
| `A7_Wiederverwendbare_Anweisungen.md` | `0.2_Aufbau_Track_KI_in_Lernen_Arbeiten_einbauen/A7_ Wiederverwendbare_Anweisungen.md` |
| `A8_Qualitaetskontrolle.md` | `0.2_Aufbau_Track_KI_in_Lernen_Arbeiten_einbauen/A8_Qualitätskontrolle.md` |
| `D1_Tokens_Kontextfenster.md` | `0.3_Das_Dahinter/D1_Tokens_Kontextfenster.md` |
| `D2_Embeddings.md` | `0.3_Das_Dahinter/D2_Embeddings.md` |
| `D3_Transformer_und_Attention.md` | `0.3_Das_Dahinter/D3.Transformer_und_Attention.md` |
| `D4_Wahrscheinlichkeit_statt_Wissen.md` | `0.3_Das_Dahinter/D4_Wahrscheinlichkeit_statt_Wissen.md` |
| `D5_Training_in_drei_Stufen.md` | `0.3_Das_Dahinter/D5_Training_in_drei_Stufen.md` |

## Ordner

* `de/`: die deutschen Originale, unverändert übernommen
* `uk/`: ukrainische Übersetzung mit gleicher Gliederung. Englische
  Fachbegriffe stehen beim ersten Auftreten in Klammern. Der YAML-Block am
  Ende (Quellen, Prüfnotizen) ist nicht übersetzt.

## Später abgleichen

Was sich im Wiki seit der Übernahme geändert hat, zeigt im Wiki-Repo:

```bash
git diff 1a4f37d -- KI-Anfänger_bis_Nerd_Die_Sammlung/0.2_Aufbau_Track_KI_in_Lernen_Arbeiten_einbauen KI-Anfänger_bis_Nerd_Die_Sammlung/0.3_Das_Dahinter
```

Änderungen dann in `de/` und `uk/` nachziehen und `node tools/check-content.mjs`
laufen lassen. Das Skript meldet, wenn die Gliederung (Überschriften,
Codeblöcke, Tabellen, Zitate) zwischen den Sprachen auseinanderläuft.
