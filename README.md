# Note CEITI

An iPhone and web app for CEITI: grades and averages, history, goals, imaginary marks and the timetable.
Personal project, not affiliated with or endorsed by CEITI.

- You enter your IDNP once. It is stored in the iOS Keychain and sent only to `api.ceiti.md`.
- There is no server of our own.
- Use it only with your own IDNP.

## Web app

A browser cannot read `api.ceiti.md` and the college blocks cloud servers, so on the web an iOS Shortcut
fetches the page from the phone and you paste it into the app. The steps are on its first screen.

## Run

    npm install
    npx expo start

## Install on an iPhone without a paid Apple account

1. Actions tab, "iOS build (unsigned)", open the latest run and download `NoteCEITI-ipa`.
2. Unzip it and install `NoteCEITI.ipa` with [Sideloadly](https://sideloadly.io) or [AltStore](https://altstore.io), signing with your own Apple ID.
3. On the iPhone, turn on Developer Mode and trust your profile. A free signature lasts 7 days.

## Averages

Teza subjects: (current average + teza) / 2. Exam subjects: average x 0.6 + exam x 0.4, not verified against an official source. Cut to two decimals, not rounded.

## Credits

The page reading approach and the teza/exam formulas are adapted from
[PlannerITI](https://github.com/JaggedGem/PlannerITI) by JaggedGem (its README states the MIT license).
Project scaffold from the Expo template (MIT, see `LICENSE`).
