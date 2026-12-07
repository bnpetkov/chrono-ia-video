# Remotion video

<p align="center">
  <a href="https://github.com/remotion-dev/logo">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-dark.apng">
      <img alt="Animated Remotion Logo" src="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-light.gif">
    </picture>
  </a>
</p>

Welcome to your Remotion project!

## Commands

**Install Dependencies**

```console
npm i --loglevel=error
```

**Start Preview**

```console
npm run dev
```

**Render video**

Run the voice-path check first — `staticFile()` resolves at render time, so
neither `remotion compositions` nor a still render catches a broken audio
path; only an actual video render does, by coming out silent.

```console
npm run check:voice
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).

## Upload to YouTube

`tools/youtube_upload.py` uploads a rendered episode via the YouTube Data
API v3. Dry run by default — pass `--confirm` to actually upload (manual
approval gate; not wired into any automated render step).

```console
python3 tools/youtube_upload.py apprendre-claude-m3            # dry run
python3 tools/youtube_upload.py apprendre-claude-m3 --confirm  # uploads, privacyStatus=private
```

Requires `pip install google-api-python-client google-auth-oauthlib`,
an OAuth client at `~/.config/chrono-ia/client_secret.json`, and
`src/videos/<episode>/publish.json` with at least `title` and
`description` (optional `tags`, `categoryId`). First run opens a browser
for consent and saves `~/.config/chrono-ia/token.json`; later runs refresh
it automatically.

## Known debt

Three `style.tsx` files exist — `src/shared/style.tsx` (Apprendre Claude,
all 7 modules) plus one each inside `notebooklm-chrono-ia` and
`claude-code-bases`. Those two are already shot and are not being
refactored. Rule going forward: a new series takes the channel-level
things from `src/shared/style.tsx` — palette, font, captions, habillage —
and adds only what is its own, such as a header title or a badge.
No fourth full copy.
