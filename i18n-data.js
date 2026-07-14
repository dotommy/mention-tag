// Shared UI translations. Used by both background.js and the options page.
// Kept in a plain JS file (not _locales) because the manual language selector
// needs to switch language at runtime, which messenger.i18n cannot do.
const MENTION_TAG_LOCALES = ["en", "it", "de", "fr"];

const MENTION_TAG_MESSAGES = {
  en: {
    optionsTitle: "Mention Tag — Settings",
    sectionLanguage: "Language",
    langAuto: "Automatic (system)",
    sectionMention: "Mention",
    optUseMailto: "Insert as a mailto link (otherwise plain text)",
    optAtPrefix: "Add the “@” prefix to the name",
    optBold: "Show the name in bold",
    sectionRecipient: "Recipient",
    recipientHint: "Where to automatically add the mentioned contact.",
    fieldLabel: "Field:",
    recipNone: "None",
    recipTo: "To",
    recipCc: "Cc",
    recipBcc: "Bcc",
    sectionBooks: "Address books to search",
    booksHint: "Uncheck the address books you don't want in the suggestions.",
    booksLoading: "Loading…",
    booksError: "Could not read the address books.",
    saveBtn: "Save",
    savedMsg: "Saved ✓",
    buyCoffee: "Buy me a coffee",
    noContact: "(no contact found)",
  },
  it: {
    optionsTitle: "Mention Tag — Impostazioni",
    sectionLanguage: "Lingua",
    langAuto: "Automatica (sistema)",
    sectionMention: "Menzione",
    optUseMailto: "Inserisci come link mailto (altrimenti testo semplice)",
    optAtPrefix: "Aggiungi il prefisso “@” al nome",
    optBold: "Mostra il nome in grassetto",
    sectionRecipient: "Destinatario",
    recipientHint: "Dove aggiungere automaticamente il contatto menzionato.",
    fieldLabel: "Campo:",
    recipNone: "Nessuno",
    recipTo: "A (To)",
    recipCc: "Cc",
    recipBcc: "Ccn (Bcc)",
    sectionBooks: "Rubriche da cercare",
    booksHint: "Deseleziona le rubriche che non vuoi includere nei suggerimenti.",
    booksLoading: "Caricamento…",
    booksError: "Impossibile leggere le rubriche.",
    saveBtn: "Salva",
    savedMsg: "Salvato ✓",
    buyCoffee: "Offrimi un caffè",
    noContact: "(nessun contatto trovato)",
  },
  de: {
    optionsTitle: "Mention Tag — Einstellungen",
    sectionLanguage: "Sprache",
    langAuto: "Automatisch (System)",
    sectionMention: "Erwähnung",
    optUseMailto: "Als mailto-Link einfügen (sonst als reiner Text)",
    optAtPrefix: "Präfix „@“ zum Namen hinzufügen",
    optBold: "Namen fett anzeigen",
    sectionRecipient: "Empfänger",
    recipientHint: "Wohin der erwähnte Kontakt automatisch hinzugefügt wird.",
    fieldLabel: "Feld:",
    recipNone: "Keiner",
    recipTo: "An (To)",
    recipCc: "Cc",
    recipBcc: "Bcc",
    sectionBooks: "Zu durchsuchende Adressbücher",
    booksHint: "Adressbücher abwählen, die nicht in den Vorschlägen erscheinen sollen.",
    booksLoading: "Wird geladen…",
    booksError: "Adressbücher konnten nicht gelesen werden.",
    saveBtn: "Speichern",
    savedMsg: "Gespeichert ✓",
    buyCoffee: "Spendier mir einen Kaffee",
    noContact: "(kein Kontakt gefunden)",
  },
  fr: {
    optionsTitle: "Mention Tag — Paramètres",
    sectionLanguage: "Langue",
    langAuto: "Automatique (système)",
    sectionMention: "Mention",
    optUseMailto: "Insérer comme lien mailto (sinon texte simple)",
    optAtPrefix: "Ajouter le préfixe « @ » au nom",
    optBold: "Afficher le nom en gras",
    sectionRecipient: "Destinataire",
    recipientHint: "Où ajouter automatiquement le contact mentionné.",
    fieldLabel: "Champ :",
    recipNone: "Aucun",
    recipTo: "À (To)",
    recipCc: "Cc",
    recipBcc: "Cci (Bcc)",
    sectionBooks: "Carnets d'adresses à rechercher",
    booksHint: "Décochez les carnets d'adresses que vous ne voulez pas dans les suggestions.",
    booksLoading: "Chargement…",
    booksError: "Impossible de lire les carnets d'adresses.",
    saveBtn: "Enregistrer",
    savedMsg: "Enregistré ✓",
    buyCoffee: "Offre-moi un café",
    noContact: "(aucun contact trouvé)",
  },
};

// Resolve the effective language: an explicit choice, or auto-detect from the
// Thunderbird UI language, falling back to English.
function mentionTagResolveLang(setting) {
  if (setting && setting !== "auto" && MENTION_TAG_LOCALES.includes(setting)) {
    return setting;
  }
  const ui = (messenger.i18n.getUILanguage() || "en").slice(0, 2).toLowerCase();
  return MENTION_TAG_LOCALES.includes(ui) ? ui : "en";
}

function mentionTagGetMessages(setting) {
  return MENTION_TAG_MESSAGES[mentionTagResolveLang(setting)];
}
