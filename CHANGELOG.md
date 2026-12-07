# Changelog

All notable changes to skimurl are listed here. Versions follow [semantic versioning](https://semver.org): `MAJOR.MINOR.PATCH`.

## [1.1.0] - 2026-12-07

### Added

- Shorten links without an account, right on the landing page. Guest links get a random code; custom aliases stay a signed-in feature
- After shortening, guests are invited to create an account or sign in to see who clicks the link
- Links a guest made in the same browser move into their account, with their clicks, when they sign up or sign in

### Changed

- Database migration `0001`: links can exist without an owner and carry a one-time claim token. Runs automatically on deploy and keeps existing links and clicks

### Removed

- Two stray HTML files (saved GitHub Actions pages) that were committed by mistake in 1.0.1

## [1.0.1] - 2026-12-04

### Added

- skimurl favicon: the ticket-stub mark as an SVG tab icon, `favicon.ico` and an Apple touch icon

### Fixed

- CI failed intermittently because browser tests ran against the development server, which compiles each page on first visit. They now run against a production build
- CI posts the end of a failing step's output as an annotation on the run page

## [1.0.0] - 2026-12-04

First release, deployed at https://skimurl.vercel.app.

### Added

- Accounts with a username and password (scrypt-hashed, JWT sessions). No email needed
- Shorten any http(s) link to a random 7-character code or a custom alias
- Short links redirect and count each visit by day, referrer, country, device and browser. Bots and link previewers are not counted
- Dashboard with clicks over 7, 30 or 90 days, change against the previous period, a clicks chart and a list of links with copy, stats and delete
- Per-link stats page with top referrers, countries, devices and browsers
- Landing page where guests can paste a link, sign up and continue with it pre-filled
- Short links use https://skimurl.vercel.app in production, overridable with `SITE_URL`
- Migrations run automatically on Vercel builds; `pnpm db:setup` prepares a local database with a demo account
- Unit, component and browser tests, and CI on GitHub Actions

[1.1.0]: https://github.com/faisbyte/skimurl/releases/tag/v1.1.0
[1.0.1]: https://github.com/faisbyte/skimurl/releases/tag/v1.0.1
[1.0.0]: https://github.com/faisbyte/skimurl/releases/tag/v1.0.0
