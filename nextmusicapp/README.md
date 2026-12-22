# Next Music App

A music player for the browser, Android, and iOS. The mobile apps use Capacitor to package the Next.js interface.

## Downloads

Download the Windows installer from the [latest GitHub release](https://github.com/Isaiah95/NextMusicApp/releases/latest). Open **Assets**, download `Next.Music.App.Setup.0.1.0.exe`, run it, and follow the installation prompts.

## Run in a browser

```bash
npm install
npm run dev
```

For a production web build, run `npm run build`; serve the generated `out` directory with `npm start`.

## Run as a Windows desktop app

Install Node.js, then install dependencies and launch the app in its desktop window:

```bash
npm install
npm run desktop:dev
```

To create a Windows installer, run:

```bash
npm run desktop:build
```

The installer is written to `release`. Rebuild it after changing the web app.

## Run as a mobile app

Install Android Studio for Android development. iOS development requires macOS and Xcode. The Android and iOS project folders are included in this repository.

After installing dependencies, build the web app and sync it to Android:

```bash
npm install
npm run mobile:sync:android
npm run mobile:android
```

Run the app from Android Studio. For iOS, use a Mac and run:

```bash
npm run mobile:sync:ios
npm run mobile:ios
```

Then build and run it from Xcode. `npm run mobile:sync` rebuilds the web app and syncs both platforms. On Windows, use `mobile:sync:android`; iOS syncing and builds must be done on macOS. If you intentionally recreate a missing native project, run `npx cap add android` or `npx cap add ios` once before syncing.
