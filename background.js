// Default settings (mirrored in options.js).
const DEFAULTS = {
  language: "auto", // "auto" | "en" | "it" | "de" | "fr"
  useMailto: true,
  recipientField: "cc", // "none" | "to" | "cc" | "bcc"
  atPrefix: false,
  bold: false,
  disabledBooks: [], // address book ids to EXCLUDE from search
};

async function getSettings() {
  const stored = await messenger.storage.local.get(DEFAULTS);
  return { ...DEFAULTS, ...stored };
}

// Register the compose script (MV3: scripting.compose).
async function setup() {
  try {
    await messenger.scripting.compose.unregisterScripts({ ids: ["mention-tag"] });
  } catch (e) {
    // no previous registration — fine
  }
  await messenger.scripting.compose.registerScripts([
    {
      id: "mention-tag",
      js: ["compose-content.js"],
      runAt: "document_idle",
    },
  ]);
  console.log("Mention Tag: compose script registered");
}
setup().catch((e) => console.error("Mention Tag: setup failed", e));

// --- read contacts from the address books ---
function fromVCard(vcard, field) {
  if (!vcard) return "";
  const m = vcard.match(new RegExp("^" + field + "[^:\\r\\n]*:(.+)$", "im"));
  return m ? m[1].trim() : "";
}

async function getAllContacts(settings) {
  const out = [];
  let books = [];
  try {
    books = await messenger.addressBooks.list(true); // include contacts inline
  } catch (e) {
    return [];
  }

  for (const book of books) {
    if (settings.disabledBooks.includes(book.id)) continue;

    let contacts = book.contacts;
    if (!contacts) {
      try {
        contacts = await messenger.contacts.list(book.id);
      } catch (e) {
        contacts = [];
      }
    }

    for (const node of contacts) {
      const p = node.properties || {};
      const vcard = p.vCard || node.vCard || "";
      const email = p.PrimaryEmail || fromVCard(vcard, "EMAIL");
      if (!email) continue;
      const name =
        p.DisplayName ||
        fromVCard(vcard, "FN") ||
        [p.FirstName, p.LastName].filter(Boolean).join(" ").trim() ||
        email;
      out.push({ name, email });
    }
  }
  return out;
}

function normList(v) {
  return Array.isArray(v) ? v.slice() : v ? [v] : [];
}

// --- message handler for the compose content script ---
messenger.runtime.onMessage.addListener(async (msg, sender) => {
  if (msg.type === "getInit") {
    const settings = await getSettings();
    let contacts = [];
    try {
      contacts = await getAllContacts(settings);
    } catch (e) {
      console.error("Mention Tag: getAllContacts failed", e);
    }
    return { settings, contacts, messages: mentionTagGetMessages(settings.language) };
  }

  if (msg.type === "addRecipient" && sender.tab) {
    const settings = await getSettings();
    const field = settings.recipientField;
    if (field === "none") return { ok: true };

    const tabId = sender.tab.id;
    const details = await messenger.compose.getComposeDetails(tabId);
    const cur = normList(details[field]);

    const already = cur.some((c) => {
      const s = typeof c === "string" ? c : c.email || "";
      return s.toLowerCase().includes(msg.email.toLowerCase());
    });
    if (!already) {
      cur.push(msg.name ? `${msg.name} <${msg.email}>` : msg.email);
      await messenger.compose.setComposeDetails(tabId, { [field]: cur });
    }
    return { ok: true };
  }
});
