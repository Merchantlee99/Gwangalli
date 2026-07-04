# Messenger Reference Notes

Date: 2026-07-03

## Sources Checked

- Abeto Messenger: https://messenger.abeto.co/
- Lazyweb query: `messenger landing page`, platform `desktop`, 8 results,
  coverage `strong`, top similarity `0.552`
- Public repo note: local Abeto screenshots are not included in this repository.
  The reference is documented as analysis notes plus the original URL to avoid
  publishing third-party captures.

## Abeto Observations

- The page is a WebGL/game-style experience with almost no DOM text.
- Metadata says: "It's a small planet, but someone's gotta make the deliveries."
- The first visible state uses a minimal loading mark with an envelope.
- The title screen centers a small illustrated planet, large physical title
  lettering, and a single start button.
- After starting, the player appears in a third-person city scene.
- Runtime UI includes classes for `dialog-button`, `side-button`, `emoji-bg`,
  `checklist-bg`, and `continue-button`.
- Loaded assets include audio groups for UI, character movement, dialogue,
  ambience, music, and multiple environments.

## Lazyweb Reference Takeaways

The most relevant results were:

- Beeper: unified messaging product landing page.
- Sendbird: business messaging and multi-channel messaging platform.
- Intercom: messaging settings and chat preview UI.
- LiveChat: messenger integration workflow.
- Smartsupp: AI shopping assistant chat.
- Twilio: conversations/messaging platform.

Takeaway: mainstream messenger products tend to sell utility, integrations, and
inbox consolidation. Abeto is different because it turns a web page into a
spatial, tactile, playable world. `밤빛 광안` should borrow that product shape,
not the messenger/delivery content.

## What To Borrow

- Strong first-viewport identity.
- One obvious start action.
- Third-person playable movement as the primary structure.
- Minimal UI layered over the world.
- Sound and small UI reactions as part of the product feel.

## What To Avoid

- Reusing the same title composition.
- Reusing handwritten block lettering.
- Reusing tiny-planet geometry.
- Reusing Abeto character silhouettes.
- Reusing messenger, delivery, letter, checklist, or route-sign content.
- Making a marketing landing page before the playable slice exists.

## Design Decision

`밤빛 광안` should start as an interactive prototype with a third-person tourist
walking through a stylized Gwangalli light-world. The site's homepage should be
the experience itself, not a promotional page.
