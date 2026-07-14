// Default settings (mirrored in background.js).
const DEFAULTS = {
  language: "auto",
  useMailto: true,
  recipientField: "cc",
  atPrefix: false,
  bold: false,
  disabledBooks: [],
};

// Apply the given language's strings to every [data-i18n] element.
function localizePage(langSetting) {
  const msgs = mentionTagGetMessages(langSetting);
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const txt = msgs[el.dataset.i18n];
    if (txt) el.textContent = txt;
  });
  return msgs;
}

async function load() {
  const s = { ...DEFAULTS, ...(await messenger.storage.local.get(DEFAULTS)) };

  document.getElementById("language").value = s.language;
  document.getElementById("useMailto").checked = s.useMailto;
  document.getElementById("atPrefix").checked = s.atPrefix;
  document.getElementById("bold").checked = s.bold;
  document.getElementById("recipientField").value = s.recipientField;

  localizePage(s.language);

  const box = document.getElementById("books");
  box.textContent = "";
  let books = [];
  try {
    books = await messenger.addressBooks.list();
  } catch (e) {
    box.textContent = mentionTagGetMessages(s.language).booksError;
    return;
  }

  for (const b of books) {
    const label = document.createElement("label");
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.dataset.bookId = b.id;
    cb.checked = !s.disabledBooks.includes(b.id);
    label.appendChild(cb);
    label.appendChild(document.createTextNode(" " + b.name));
    box.appendChild(label);
  }
}

async function save() {
  const disabledBooks = [
    ...document.querySelectorAll("#books input[type=checkbox]"),
  ]
    .filter((cb) => !cb.checked)
    .map((cb) => cb.dataset.bookId);

  const language = document.getElementById("language").value;
  const settings = {
    language,
    useMailto: document.getElementById("useMailto").checked,
    atPrefix: document.getElementById("atPrefix").checked,
    bold: document.getElementById("bold").checked,
    recipientField: document.getElementById("recipientField").value,
    disabledBooks,
  };

  await messenger.storage.local.set(settings);

  const status = document.getElementById("status");
  status.textContent = mentionTagGetMessages(language).savedMsg;
  setTimeout(() => (status.textContent = ""), 1500);
}

document.addEventListener("DOMContentLoaded", () => {
  load();
  document.getElementById("save").addEventListener("click", save);
  // live preview: re-localize immediately when the language selector changes
  document.getElementById("language").addEventListener("change", (e) => {
    localizePage(e.target.value);
  });
});