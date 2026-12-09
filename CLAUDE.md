# Ollie's Playground: project instructions

Read `HANDOFF.md` first. It has the current state, the decision ledger and the working agreements.

- **Handoff:** keep `HANDOFF.md` current with the `handoff-ledger` skill. Refresh the snapshot when a batch of work ends; append a ledger row the moment a durable decision is made; never edit or delete old rows.
- **QA:** every correction from the owner becomes a rule in `QA_LEDGER.md` (the `qa-ledger` skill). Check every change against all of it before showing it.
- **Public repo:** never put the child's name or any personal detail in code, commits or docs. That includes recordings of a name and any photo: those are added on the device in the grown-up area and never committed.
- **Player setup:** the new-player screen asks for a name, an optional "say it as" spelling for the device voice, a picture (a drawn animal or an uploaded photo) and pronouns. Pronouns are she / her or he / him only; they / them is used only for groups (plural), never for one player. Pronouns are collected now for future use: when a line about the player needs one, use `S.pro(p, form)` for text and `S.proPart(p, form)` for speech (clips `pr_she`, `pr_him` ...). With no pronoun set, both fall back to the player's name.
- **Spoken names:** a player's name is spoken from the recording the grown-up added on the device if there is one, otherwise by the device voice using "say it as". `S.namePart(p)` builds that part; use it wherever a name is spoken.
- **Deploying:** pushing `main` publishes the live site. Commit or push only when the owner asks.
- **Tests:** run every `tools/t-*.js` file with Node from the repo root before shipping. Bump `VERSION` in `games/sw.js` after changing any shell file.
