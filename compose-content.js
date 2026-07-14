// Runs inside the compose editor. Detects "@word", shows a contact dropdown,
// inserts the chosen contact (as mailto link or text) and adds them to a
// recipient field. Behaviour is driven by the options page (via getInit).
(() => {
  let initData = null; // { settings, contacts }
  let box = null; // dropdown element
  let items = []; // filtered contacts currently shown
  let activeIndex = 0;
  let replaceRange = null; // range covering the "@query" text

  async function ensureInit() {
    if (initData) return initData;
    try {
      const resp = await messenger.runtime.sendMessage({ type: "getInit" });
      initData = {
        settings: (resp && resp.settings) || {},
        contacts: (resp && resp.contacts) || [],
        messages: (resp && resp.messages) || {},
      };
    } catch (e) {
      console.error("Mention Tag: getInit error", e);
      initData = { settings: {}, contacts: [], messages: {} };
    }
    return initData;
  }

  function closeBox() {
    if (box) {
      box.remove();
      box = null;
    }
    items = [];
    activeIndex = 0;
    // do NOT reset replaceRange here (render() calls closeBox right after it is set)
  }

  function setActive(i) {
    if (!box) return;
    activeIndex = i;
    [...box.children].forEach((row, idx) => {
      row.style.background = idx === i ? "#e6f0ff" : "";
    });
  }

  function render(list, rect) {
    closeBox();
    box = document.createElement("div");
    box.setAttribute("contenteditable", "false");
    box.style.cssText =
      "position:fixed;z-index:2147483647;background:#fff;color:#000;" +
      "border:1px solid #ccc;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,.2);" +
      "font:14px sans-serif;max-height:220px;overflow:auto;min-width:220px;" +
      "user-select:none;-moz-user-select:none;";
    box.style.left = Math.round(rect.left) + "px";
    box.style.top = Math.round(rect.bottom + 2) + "px";
    items = list;

    if (!list.length) {
      const row = document.createElement("div");
      const msgs = (initData && initData.messages) || {};
      row.textContent = msgs.noContact || "(no contact found)";
      row.style.cssText = "padding:6px 10px;color:#888;white-space:nowrap;";
      box.appendChild(row);
      document.body.appendChild(box);
      return;
    }

    list.forEach((c, i) => {
      const row = document.createElement("div");
      row.textContent = `${c.name} <${c.email}>`;
      row.style.cssText = "padding:6px 10px;cursor:pointer;white-space:nowrap;";
      row.addEventListener("mousedown", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        choose(i);
      });
      row.addEventListener("mouseenter", () => setActive(i));
      box.appendChild(row);
    });
    document.body.appendChild(box);
    setActive(0);
  }

  function choose(i) {
    const c = items[i];
    if (!c || !replaceRange) {
      closeBox();
      return;
    }
    const settings = (initData && initData.settings) || {};
    const displayName = (settings.atPrefix ? "@" : "") + c.name;

    try {
      replaceRange.deleteContents();
      const space = document.createTextNode(" ");

      let node;
      if (settings.useMailto) {
        node = document.createElement("a");
        node.setAttribute("href", "mailto:" + c.email);
        node.textContent = displayName;
        if (settings.bold) node.style.fontWeight = "bold";
      } else if (settings.bold) {
        node = document.createElement("b");
        node.textContent = displayName;
      } else {
        node = document.createTextNode(displayName);
      }

      replaceRange.insertNode(space); // ends up after the node
      replaceRange.insertNode(node); // inserted before the space

      // caret into the trailing space, OUTSIDE any link, so typing continues normally
      const sel = window.getSelection();
      sel.removeAllRanges();
      const r = document.createRange();
      r.setStartAfter(space);
      r.collapse(true);
      sel.addRange(r);
    } catch (e) {
      console.error("Mention Tag: insert failed", e);
    }

    messenger.runtime.sendMessage({
      type: "addRecipient",
      email: c.email,
      name: c.name,
    });
    closeBox();
  }

  async function onInput() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) {
      closeBox();
      return;
    }
    const range = sel.getRangeAt(0);
    const node = range.endContainer;
    if (node.nodeType !== Node.TEXT_NODE) {
      closeBox();
      return;
    }
    const offset = range.endOffset;
    const before = node.textContent.slice(0, offset);
    const m = before.match(/@([^\s@]*)$/);
    if (!m) {
      closeBox();
      return;
    }

    const query = m[1].toLowerCase();
    const { contacts } = await ensureInit();
    const filtered = contacts
      .filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.email.toLowerCase().includes(query)
      )
      .slice(0, 8);

    const start = offset - m[0].length;
    replaceRange = document.createRange();
    replaceRange.setStart(node, start);
    replaceRange.setEnd(node, offset);

    render(filtered, replaceRange.getBoundingClientRect());
  }

  document.addEventListener("input", onInput, true);
  document.addEventListener(
    "keydown",
    (e) => {
      if (!box) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive(Math.min(activeIndex + 1, items.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive(Math.max(activeIndex - 1, 0));
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        choose(activeIndex);
      } else if (e.key === "Escape") {
        closeBox();
      }
    },
    true
  );
  document.addEventListener(
    "click",
    (e) => {
      if (box && !box.contains(e.target)) closeBox();
    },
    true
  );
})();
