# SlotAudit data (Harvard Dataverse copy)

**Cite the archive, not this copy.** SlotAudit data is archived at Zenodo, with a DOI that covers every version: https://doi.org/10.5281/zenodo.25420147. This Harvard Dataverse record is a mirror of that archive; its own DOI names this copy only.

SlotAudit (https://slotaudit.com) counts slot rounds in the studios' free demos and publishes every counted round as open data: 36 studies, 2,642,000 paid rounds of 36 Pragmatic Play slots, for the standard spin, the ante bet and the bonus buys where a game has them. Run by Matze Karajanov. No casino or studio pays for a number. rounds.csv holds every counted round of every study in one table; summary.csv gives, per study and mode, the stated RTP and who states it, what the sample paid back with its 95% range, and the middle 100-spin stretch. The folder studies/ holds each study as published: a manifest of what was registered before counting with file digests, the study's analysis.json (the returns with their 95% ranges and the other figures of that file) and reproduce.cjs, which rebuilds analysis.json from the rounds. The folder casinos/ holds the RTP that licensed online casinos state on their own public game pages beside the studio's top figure, one row per figure with the date and the casino page: stated by the casino, not measured; source https://slotaudit.com/casinos. The source is slotaudit.com: each study page has the charts, the plain answers and the limits of its sample; the method is at https://slotaudit.com/methodology. Demo credits, not money; one count per game is one sample, not proof of a game's true return and not a statement about any casino.

Known issue: in eight super bonus buys that reached the top prize, free_spin_steps is one too high: one on Big Bass Splash 1000 (session/round 43/15) and seven on Sweet Rush Bonanza (session/round 3/11, 5/9, 9/5, 10/8, 40/9, 48/19 and 51/18). What those rounds cost and paid is right. Source: https://slotaudit.com/corrections

Studies in this deposit:

- Big Bass Bonanza: what 50,000 standard spins paid back (2026-12-17): https://slotaudit.com/studies/big-bass-bonanza-50000-standard-spins
- Big Bass Bonanza 1000: 50,000 spins, counted twice (2026-12-30): https://slotaudit.com/studies/big-bass-bonanza-1000-50000-spins-counted-twice
- Big Bass Splash: 50,000 standard spins v 1,000 bonus buys (2026-12-23): https://slotaudit.com/studies/big-bass-splash-50000-spins-1000-bonus-buys
- Big Bass Splash 1000: 50,000 standard spins v 50,000 ante spins v two bonus buys (2026-12-21): https://slotaudit.com/studies/big-bass-splash-1000-standard-v-ante-v-two-bonus-buys
- Big Bass Trophy Catch: 50,000 standard spins v 50,000 ante spins v two bonus buys (2026-12-23): https://slotaudit.com/studies/big-bass-trophy-catch-standard-v-ante-v-two-bonus-buys
- Bigger Bass Bonanza: 100,000 standard spins (2026-12-23): https://slotaudit.com/studies/bigger-bass-bonanza-100000-standard-spins
- Bigger Bass Splash: 50,000 standard spins v 50,000 ante spins v two bonus buys (2026-12-23): https://slotaudit.com/studies/bigger-bass-splash-standard-v-ante-v-two-bonus-buys
- Buffalo King: 50,000 standard spins v 1,000 bonus buys (2027-01-01): https://slotaudit.com/studies/buffalo-king-50000-spins-1000-bonus-buys
- Buffalo King Megaways: 50,000 standard spins v 1,000 bonus buys (2026-12-29): https://slotaudit.com/studies/buffalo-king-megaways-50000-spins-1000-bonus-buys
- Christmas Big Bass Bonanza: 50,000 standard spins v 1,000 bonus buys (2027-01-01): https://slotaudit.com/studies/christmas-big-bass-bonanza-50000-spins-1000-bonus-buys
- Curse of the Werewolf Megaways: 50,000 standard spins v 1,000 bonus buys (2026-12-30): https://slotaudit.com/studies/curse-of-the-werewolf-megaways-50000-spins-1000-bonus-buys
- Fruit Party: 50,000 standard spins v 1,000 bonus buys (2026-12-29): https://slotaudit.com/studies/fruit-party-50000-spins-1000-bonus-buys
- Gates of Olympus: 50,000 standard spins v 50,000 ante spins v 1,000 bonus buys (2026-12-17): https://slotaudit.com/studies/gates-of-olympus-standard-v-ante-v-bonus-buy
- Gates of Olympus 1000: 50,000 standard rounds v 50,000 ante rounds (2026-12-15): https://slotaudit.com/studies/gates-of-olympus-1000-standard-v-ante
- Gates of Olympus Super Scatter: 50,000 standard spins v 50,000 ante spins v 1,000 of each bonus buy (2026-12-18): https://slotaudit.com/studies/gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys
- Gravity Bonanza: 50,000 standard spins v 1,000 bonus buys (2026-12-25): https://slotaudit.com/studies/gravity-bonanza-50000-spins-1000-bonus-buys
- John Hunter and the Book of Tut: 50,000 standard spins v 1,000 bonus buys (2026-12-25): https://slotaudit.com/studies/john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys
- Joker's Jewels: 50,000 spins on a slot with no bonus (2026-12-30): https://slotaudit.com/studies/jokers-jewels-50000-spins
- Madame Destiny Megaways: 50,000 standard spins v 1,000 bonus buys (2026-12-29): https://slotaudit.com/studies/madame-destiny-megaways-50000-spins-1000-bonus-buys
- Starlight Princess: 50,000 standard spins v 50,000 ante spins v 1,000 bonus buys (2026-12-21): https://slotaudit.com/studies/starlight-princess-standard-v-ante-v-bonus-buy
- Starlight Princess 1000: 50,000 standard spins v 50,000 ante spins v 1,000 bonus buys (2026-12-17): https://slotaudit.com/studies/starlight-princess-1000-standard-v-ante-v-bonus-buy
- Sugar Rush: what 50,000 spins and 1,000 bonus buys paid back (2026-12-17): https://slotaudit.com/studies/sugar-rush-50000-spins-1000-bonus-buys
- Sugar Rush 1000: 50,000 spins v 1,000 bonus buys v 1,000 super bonus buys (2026-12-17): https://slotaudit.com/studies/sugar-rush-1000-spins-v-two-bonus-buys
- Sugar Rush Super Scatter: 50,000 standard spins v 50,000 ante spins v two bonus buys (2026-12-25): https://slotaudit.com/studies/sugar-rush-super-scatter-standard-v-ante-v-two-bonus-buys
- Sweet Bonanza: 50,000 standard spins v 50,000 ante spins v 1,000 bonus buys (2026-12-24): https://slotaudit.com/studies/sweet-bonanza-standard-v-ante-v-bonus-buy
- Sweet Bonanza 1000: 50,000 standard spins v 50,000 ante spins v 1,000 of each bonus buy (2026-12-17): https://slotaudit.com/studies/sweet-bonanza-1000-standard-v-ante-v-two-bonus-buys
- Sweet Bonanza Xmas: 50,000 standard spins v 1,000 bonus buys (2026-12-27): https://slotaudit.com/studies/sweet-bonanza-xmas-50000-spins-1000-bonus-buys
- Sweet Rush Bonanza: 50,000 standard spins v 50,000 ante spins v two bonus buys (2026-12-23): https://slotaudit.com/studies/sweet-rush-bonanza-standard-v-ante-v-two-bonus-buys
- The Dog House: what 100,000 standard spins paid back (2026-12-20): https://slotaudit.com/studies/the-dog-house-100000-standard-spins
- The Dog House – Dog or Alive: what 50,000 spins and 1,000 bonus buys paid back (2026-12-20): https://slotaudit.com/studies/the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys
- The Dog House Megaways: what 50,000 spins and 2,000 bonus buys paid back (2026-12-20): https://slotaudit.com/studies/the-dog-house-megaways-50000-spins-2000-bonus-buys
- The Dog House Multihold: 50,000 standard spins v 1,000 bonus buys (2026-12-30): https://slotaudit.com/studies/the-dog-house-multihold-50000-spins-1000-bonus-buys
- Wild West Gold: 50,000 standard spins v 1,000 bonus buys (2026-12-23): https://slotaudit.com/studies/wild-west-gold-50000-spins-1000-bonus-buys
- Wolf Gold: 100,000 standard spins (2026-12-23): https://slotaudit.com/studies/wolf-gold-100000-standard-spins
- Wolf Gold 4 Pack: 50,000 standard spins v 1,000 bought bonus wheels (2026-12-23): https://slotaudit.com/studies/wolf-gold-4-pack-50000-spins-1000-bonus-buys
- Zeus vs Hades – Gods of War: 50,000 Hades spins v two bonus buys (2026-12-23): https://slotaudit.com/studies/zeus-vs-hades-50000-hades-spins-v-two-bonus-buys

Files: casinos/stated-rtp.csv and casinos/README.md (the casino table, CC BY 4.0), rounds.csv (every study, with a `study` column), summary.csv, studies/<study>/ (rounds.csv, analysis.json, manifest.json, reproduce.cjs, README.md, and other-bonuses.csv where a game has a bonus other than free spins), CITATION.cff, LICENSE-DATA.md (CC BY 4.0), LICENSE-CODE.md (MIT).

Cite as: Matze Karajanov, "SlotAudit data: 36 studies, 2,642,000 counted slot rounds from official studio demos", SlotAudit, 2026. https://doi.org/10.5281/zenodo.25420147. For one study, credit SlotAudit and link the study page you used. Contact: matze@slotaudit.com
