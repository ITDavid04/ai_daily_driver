/* Gemeinsame Struktur der App: welche Apps es gibt, welche Lektionen sie
   enthalten, die Artikel der Bibliothek und die fünf Adressen. Alle Texte stehen in
   content-de.js und content-uk.js, hier nur IDs, Farben und Links. */
window.SHARED = {
  stand: '2026-12',

  apps: [
    { id: 'start',      color: '#c2410c', icon: 'start',     lessons: ['willkommen'] },
    { id: 'grundlagen', color: '#1d4ed8', icon: 'basics',    lessons: ['llm', 'tokens', 'halluzination', 'agent'] },
    { id: 'ziel',       color: '#7c3aed', icon: 'target',    lessons: ['werkzeug', 'gewohnheiten', 'verantwortung', 'review'] },
    { id: 'uebungen',   color: '#15803d', icon: 'exercise',  lessons: ['anweisungen', 'planung', 'struktur'] },
    { id: 'bonus',      color: '#b45309', icon: 'bonus',     lessons: ['ki-vs-agent', 'harness', 'skills-loops', 'skripte', 'erweiterungen', 'workflow'] },
    { id: 'bibliothek', color: '#3f6212', icon: 'library',   type: 'articles' },
    { id: 'links',      color: '#0f766e', icon: 'links',     type: 'links' },
    { id: 'glossar',    color: '#a16207', icon: 'glossary',  type: 'glossary' },
    { id: 'papierkorb', color: '#475569', icon: 'trash',     type: 'trash' },
    /* Notizen: sitzt unten links in der Taskleiste, nicht auf dem Desktop.
       Gespeichert wird nur im Browser (localStorage, Schlüssel kiw.notes). */
    { id: 'notizen',    color: '#4f46e5', icon: 'notes',     type: 'notes', desk: false },
    /* Einstellungen: Sprache, Darstellung, Fortschritt. Über das Startmenü erreichbar. */
    { id: 'einstellungen', color: '#334155', icon: 'settings', type: 'settings', desk: false }
  ],

  /* Bibliothek: ausführliche Artikel als Markdown-Dateien in
     artikel/<sprache>/<datei>. Beide Sprachordner enthalten dieselben
     Dateinamen. Titel stehen in den Sprachdateien unter articles. */
  articles: {
    dir: 'artikel/',
    groups: [
      { id: 'praxis',   items: ['A2', 'A5', 'A7', 'A8'] },
      { id: 'dahinter', items: ['D1', 'D2', 'D3', 'D4', 'D5'] }
    ],
    files: {
      A2: 'A2_Kontext_ist_alles.md',
      A5: 'A5_Code_mit_KI.md',
      A7: 'A7_Wiederverwendbare_Anweisungen.md',
      A8: 'A8_Qualitaetskontrolle.md',
      D1: 'D1_Tokens_Kontextfenster.md',
      D2: 'D2_Embeddings.md',
      D3: 'D3_Transformer_und_Attention.md',
      D4: 'D4_Wahrscheinlichkeit_statt_Wissen.md',
      D5: 'D5_Training_in_drei_Stufen.md'
    }
  },

  /* Höchstens fünf Adressen, Texte dazu in den Sprachdateien. */
  links: [
    { id: 'anthropic-agents', url: 'https://www.anthropic.com/engineering/building-effective-agents', lang: 'EN' },
    { id: 'hf-agents',        url: 'https://huggingface.co/learn/agents-course', lang: 'EN' },
    { id: 'promptingguide',   url: 'https://www.promptingguide.ai/de', lang: 'DE / EN' },
    { id: 'willison',         url: 'https://simonwillison.net/', lang: 'EN' },
    { id: 'localllama',       url: 'https://www.reddit.com/r/LocalLLaMA/', lang: 'EN' }
  ]
};
