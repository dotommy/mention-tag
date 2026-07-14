<p align="center">
  <img src="icons/icon-128.png" width="96" alt="Mention Tag logo">
</p>

<h1 align="center">Mention Tag</h1>

A Thunderbird add-on that brings `@`-mentions to the compose window.

Type `@` in the body of an email, pick a contact from your address book, and
the person is inserted as a `mailto:` link and added to a recipient field
(To/Cc/Bcc). It's the same gesture you already use in Outlook or Teams, without
leaving Thunderbird.

## What it does

- `@` + a few letters filters your address book contacts in a small dropdown.
- Pick with the mouse, or arrow keys + Enter/Tab.
- The chosen contact is inserted into the message and added to a recipient
  field.
- Works on old and new messages — it runs in the compose window, not on the
  server.

Because it's a client-side add-on, it can't send a "you were mentioned"
notification the way Microsoft's servers do. It inserts the link and fills the
recipient field; the person receives a normal email.

## Options

Open the add-on's options (Add-ons Manager → Mention Tag → Options):

- **Language** — follows Thunderbird by default; can be forced to IT/EN/DE/FR.
- **Mention** — insert as a `mailto:` link or plain text, keep the `@` prefix,
  bold the name.
- **Recipient** — which field to add the contact to: None / To / Cc / Bcc.
- **Address books** — pick which books are searched (handy to exclude
  auto-collected addresses).

## Install

### From Thunderbird Add-ons (recommended)

[![Get it on Thunderbird Add-ons](https://img.shields.io/badge/Get%20it%20on-Thunderbird%20Add--ons-0a84ff?logo=thunderbird&logoColor=white)](https://addons.thunderbird.net/thunderbird/addon/mention-tag/)

Install directly from
[addons.thunderbird.net](https://addons.thunderbird.net/thunderbird/addon/mention-tag/).

### From a release `.xpi`

Every [release](../../releases) has a pre-built `mention-tag.xpi` attached
(built by GitHub Actions).

1. Download `mention-tag.xpi` from the latest release.
2. Add-ons Manager (`Ctrl+Shift+A`) → gear icon → *Install Add-on From File…*
3. Select the downloaded file.

Unsigned builds require `xpinstall.signatures.required = false` in
`about:config`, or use the temporary load in `about:debugging` for development.

## Build

The add-on is plain JavaScript — no build step. GitHub Actions packages the
`.xpi` on every push and attaches it to tagged releases (see
[`.github/workflows/build.yml`](.github/workflows/build.yml)).

To package it by hand, zip the contents of this folder (with `manifest.json` at
the root) and rename to `.xpi`:

```
zip -r mention-tag.xpi manifest.json background.js compose-content.js \
    options.html options.js i18n-data.js _locales icons
```

## Permissions

- `addressBooks` — read contacts for suggestions.
- `compose` — read the current recipients and add the mentioned contact.
- `scripting` — inject the mention script into the compose window.
- `storage` — save your options.

No data leaves Thunderbird.

## License

MIT — see [LICENSE](LICENSE).

## Bugs & feature requests

Open an [issue](../../issues) on GitHub.

## Support

If it's useful to you:

<a href="https://www.buymeacoffee.com/dotommy">
  <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" height="48" alt="Buy me a coffee">
</a>