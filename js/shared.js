/* Gemeinsame Struktur der App: welche Apps es gibt, welche Lektionen sie
   enthalten, Wiki-Verweise und die fünf Adressen. Alle Texte stehen in
   content-de.js und content-uk.js, hier nur IDs, Farben und Links. */
window.SHARED = {
  stand: '2026-12',

  apps: [
    { id: 'start',      color: '#c2410c', icon: 'start',     lessons: ['willkommen'] },
    { id: 'grundlagen', color: '#1d4ed8', icon: 'basics',    lessons: ['llm', 'tokens', 'halluzination', 'agent'] },
    { id: 'ziel',       color: '#7c3aed', icon: 'target',    lessons: ['werkzeug', 'gewohnheiten', 'verantwortung', 'review'] },
    { id: 'uebungen',   color: '#15803d', icon: 'exercise',  lessons: ['anweisungen', 'planung', 'struktur'] },
    { id: 'bonus',      color: '#b45309', icon: 'bonus',     lessons: ['ki-vs-agent', 'harness', 'skills-loops', 'skripte', 'erweiterungen', 'workflow'] },
    { id: 'links',      color: '#0f766e', icon: 'links',     type: 'links' },
    { id: 'glossar',    color: '#a16207', icon: 'glossary',  type: 'glossary' },
    { id: 'wiki',       color: '#3f6212', icon: 'wiki',      type: 'external', url: 'https://itdavid04.github.io/Wiki-APP/' },
    { id: 'papierkorb', color: '#475569', icon: 'trash',     type: 'trash' }
  ],

  /* Artikel im Lern-Wiki (Deutsch). Pfade relativ zum Repo-Stamm. */
  wikiBase: 'https://github.com/ITDavid04/Lern-Wiki/blob/main/',
  wiki: {
    E1: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.1_Was ist KI/E1_Was_ist_KI_Überhaupt.md', title: 'KI-E1 · Was ist KI überhaupt?' },
    E2: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.1_Was ist KI/E2_Die_Vielfalt_der_Werkzeuge.md', title: 'KI-E2 · Die Vielfalt der Werkzeuge' },
    E4: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.1_Was ist KI/E4_gutes_Prompten.md', title: 'KI-E4 · Gutes Prompten' },
    E6: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.1_Was ist KI/E6_Grenzen_und_Halluzinationen.md', title: 'KI-E6 · Grenzen und Halluzinationen' },
    E7: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.1_Was ist KI/E7_Datenschutz_IM_Alltag.md', title: 'KI-E7 · Datenschutz im Alltag' },
    E8: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.1_Was ist KI/E8_KI_Alltag_außerhalb_des_Chats.md', title: 'KI-E8 · KI im Alltag außerhalb des Chats' },
    A1: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.2_Aufbau_Track_KI_in_Lernen_Arbeiten_einbauen/A1_Werkzeugwahl_im_Alltag.md', title: 'KI-A1 · Werkzeugwahl im Alltag' },
    A2: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.2_Aufbau_Track_KI_in_Lernen_Arbeiten_einbauen/A2_Kontext_ist_alles.md', title: 'KI-A2 · Kontext ist alles' },
    A5: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.2_Aufbau_Track_KI_in_Lernen_Arbeiten_einbauen/A5_Code_mit_KI.md', title: 'KI-A5 · Code mit KI' },
    A7: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.2_Aufbau_Track_KI_in_Lernen_Arbeiten_einbauen/A7_ Wiederverwendbare_Anweisungen.md', title: 'KI-A7 · Wiederverwendbare Anweisungen' },
    A8: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.2_Aufbau_Track_KI_in_Lernen_Arbeiten_einbauen/A8_Qualitätskontrolle.md', title: 'KI-A8 · Qualitätskontrolle' },
    D1: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.3_Das_Dahinter/D1_Tokens_Kontextfenster.md', title: 'KI-D1 · Tokens und Kontextfenster' },
    D4: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.3_Das_Dahinter/D4_Wahrscheinlichkeit_statt_Wissen.md', title: 'KI-D4 · Wahrscheinlichkeit statt Wissen' },
    D6: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.3_Das_Dahinter/D6_Modellfamilien_und_Größen.md', title: 'KI-D6 · Modellfamilien und Größen' },
    D8: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.3_Das_Dahinter/D8_Warum_Halluzinationen_entstehen.md', title: 'KI-D8 · Warum Halluzinationen entstehen' },
    P2: { path: 'KI-Anfänger_bis_Nerd_Die_Sammlung/0.4_Profi_Track/P2_API_Nutzung.md', title: 'KI-P2 · API-Nutzung' },
    RA1: { path: 'Recherche_Agent/1.Einleitung.md', title: 'Recherche-Agent · Einleitung' },
    RA3: { path: 'Recherche_Agent/3.Tag2_Agent_Konfigurieren.md', title: 'Recherche-Agent · Agent konfigurieren' },
    GIT3: { path: 'Github/3.Basis_Workflow.md', title: 'GitHub · Basis-Workflow' },
    LF43B: { path: 'Lernmaterial_Lernfelder/Lernfeld_4/LF4.3B_Security_Awareness_Supply-Chain_KI-Sicherheit.md', title: 'LF4.3B · Security Awareness, Supply Chain, KI-Sicherheit' },
    LF62: { path: 'Lernmaterial_Lernfelder/Lernfeld_6_Service_Desk/LF6.2_Systembereitstellung_Software_Identitätsmanagement.md', title: 'LF6.2 · Systembereitstellung und Identitätsmanagement' },
    LF63: { path: 'Lernmaterial_Lernfelder/Lernfeld_6_Service_Desk/LF6.3_IT_Lifecycle_Bestandsverwaltung.md', title: 'LF6.3 · IT-Lifecycle und Bestandsverwaltung' },
    SH2: { path: 'Ubuntu/Research/Dokumentationen/nano2_Von_Aliasen_zu_Shell_Skripten.md', title: 'Ubuntu · Von Aliasen zu Shell-Skripten' }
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
