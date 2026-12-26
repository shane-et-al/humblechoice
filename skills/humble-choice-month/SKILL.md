---
name: humble-choice-month
description: Collect, backfill, or refresh one or more Humble Choice monthly game bundles in the local Humble Choice dataset. Research each lineup, complete the SCHEMA.md records and media, validate them, and update the viewer index.
---

# Humble Choice monthly collection

Use the requested project root, otherwise the active checkout containing `SCHEMA.md` and `index.json`, or the project root directory two levels up from this file on the local machine. Read its `AGENTS.md`, `SCHEMA.md`, index and one recent complete game. Follow the current project schema. The supplied Python 3.10+ helpers expect v1.0 and use ImageMagick 7 (`magick`) for screenshots. Run from the project root, with `SKILL` set to the absolute directory containing this file.

Resolve the requested month or range to YYYY-MM. For “latest”, verify the most recently announced lineup. For a range, process each month independently and skip existing months unless a refresh was requested. Never extrapolate unannounced lineups. Work in a fresh temporary directory per month. Keep partial work separate from the viewer.

## Establish the lineup

Use web research. Check Humble's dated Choice announcement, monthly page or publisher announcement and cross-check against contemporaneous coverage such as GamingOnLinux. Resolve conflicting lists, exact editions, included DLC, redemption stores and alternate keys. Keep announcement order. Exclude demos, playtests, subscriptions and non-games. Do not count DLC separately. Verify each Steam app ID against the title, developer, edition and product type. Check for a Steam version even with a different redemption store.

Create `$STAGE/lineup.json` outside the archive. This fragment illustrates one row of a month. Supply the entire verified roster and a real announcement URL.

```json
{
  "month": "2026-12",
  "lineup": "https://www.gamingonlinux.com/2026/12/decembers-humble-choice-brings-doom-the-dark-ages-and-echo-point-nova/",
  "games": [
    {"name": "Echo Point Nova", "steam_app_id": 1836730, "storefront": "Steam"}
  ]
}
```

Each row may override `lineup` and include `edition`, `included_dlc` and `listing_url`. Provide the redemption URL for non-Steam games. Use null for an unavailable Steam ID. Each DLC needs its name, verified storefront URL and numeric US regular price or null. Use `steam_media_fallback: true` only after checking the redemption store and confirming that the corresponding Steam assets are needed. Put relevant exclusions, exceptions and additional source URLs in the optional top-level `notes`.

## Build and complete the draft

Set `MONTH` to the selected YYYY-MM. This command creates a fresh month under the staging directory and refuses to overwrite an existing one.

```sh
python3 -B "$SKILL/scripts/collect.py" "$STAGE/lineup.json" --stage "$STAGE"
```

The helper uses public Steam app details, the Steam Deck report and SteamSpy. It collects available metadata, US Steam prices, all-time reviews, median playtime, images and trailer links. Check reported errors and title comparisons before using the results. If a service blocks access, respect rate limits and use other verifiable sources. A successful command produces a draft with outstanding research, including a required `similar_games_source` for every game.

Complete **every game** in `$STAGE/$MONTH/$MONTH.json` against the schema. Work through these checks even if the draft already has values.

- Confirm actual PC launch date, PC year, original release year across platforms, current early access status, developers, publishers, genres, Steam tags, native OS support, Steam Deck rating, controller support and features. Verify tags and storefront feature names. Resolve raw category tokens where possible. Check platform differences for non-Steam keys.
- Prefer the redemption listing for the short description, pricing and imagery. Record substitutions in source fields and notes. Verify USD base prices separately from special edition or DLC prices. Sum additional regular prices only when the complete content total is known. Date current prices and ratings by the actual collection day, including for historical months.
- Seek the PC Metacritic score and OpenCritic average with URLs. Record any other platform or secondary source accurately. Read Steam's recent review panel for percentage, count, label, window and language scope. Keep all-time counts consistent with their scopes. Use separate count source and scope when appropriate. Only use a dated launch-time source for the bundle announcement percentage. Preserve that historical value when refreshing.
- Seek HowLongToBeat main, extras and completionist estimates for the correct version. A clearly attributed listing such as Deku Deals can serve as a secondary source. Record decimal hours and scope. Keep SteamSpy median minutes and hours separate. Add comparable games from a cited list or label editorial selections with the actual gameplay and genre rationale.
- Review source URLs and actual images for correct game, artwork type, valid file and attribution. Aim for header, both capsules and four or five distinct screenshots when available. Use the stored paths exactly, including sanitized names. For alternate artwork set the real source storefront and explain the substitution. Set `storefront_media_verified` only for imagery verified on the redemption store. Never fabricate gameplay images.
- Verify an official game trailer, preferably from the publisher or developer. Record title, YouTube ID, watch and privacy-enhanced embed URLs. Keep Steam streams as remote links. If no reliable embed is available use authentic screenshots as a fallback. For a working watch link with a blocked embed, explicitly set `slideshow_fallback` true to include both. Check the local page in a browser.
- Use null for unverified nullable scalars, empty arrays for unavailable lists and actual numeric zero only when verified. Preserve all required fields. If required evidence is missing, keep a draft and report the gap. For refreshes compare against the existing month, retain curated corrections, historical facts, paths and media, and document dates of any retained older observations. Avoid dropping records on transient failures.

## Prepare screenshots, validate and integrate

Apply these limits to every `gameplay_screenshot` in the staged month, including manually sourced and refreshed images. Keep original paths, attribution and formats. Preserve aspect ratio, fit within **1200 × 800 pixels** without cropping or enlarging, and encode JPEGs at **quality 60**. Keep each non-JPEG strictly below **300,000 bytes**. Leave headers, capsules and other media unchanged.

`collect.py` processes Steam screenshots on download. Always run `pages.py` after the last media edit. It also processes screenshots for games with existing HTML pages and skips already compliant files. Inspect reduced images for readability. Resolve conversion errors before integration. Run these commands only on a staged copy.

```sh
python3 -B "$SKILL/scripts/pages.py" "$MONTH" --stage "$STAGE"
python3 -B "$SKILL/scripts/bundle.py" "$MONTH" --stage "$STAGE"
```

The page helper creates missing local HTML pages from the completed JSON. Review existing pages separately on refresh. The validator reads the project's TypeScript-style interfaces, checks fields, types, ranges, identifiers, paths and image signatures. Both `--stage` and `--index` enforce the screenshot limits. Read-only checks of older archived months stay compatible with historical image sizes. Cross-check the roster, provenance, actual image content and historical claims yourself. Verify the count matches the researched lineup, notes describe actual exceptions and every local reference works. Fix reported issues and rerun.

For a new month copy the validated month directory into the project only when the destination does not exist. For a requested refresh merge only reviewed changes, preserving unrelated edits. Never copy the seed or auxiliary files. Then run the following from the project root.

```sh
python3 -B "$SKILL/scripts/bundle.py" "$MONTH" --index
```

This rechecks the installed month and atomically updates the sorted, unique list of monthly paths. Omit `--index` for read-only validation. Confirm the viewer loads the month and opens a card, its media and sources. Report month, game and media counts, validation, exclusions, substitutions, missing evidence and index status. Keep the viewer code and other months untouched.
