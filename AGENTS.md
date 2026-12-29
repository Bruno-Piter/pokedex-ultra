<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# What's new

Every update that the user notices goes into `data/news.json`, in the same commit: a new entry at the top, with a new id, the date it is published and a short sentence in English, Portuguese and Japanese, written for who uses the app, without technical terms. The app shows it at the entry to everyone who hasn't seen it. The automatic refresh of the Champions data is not news. Never change the id of an entry that was published: it would show again.

# Android releases

- Whatever changes in `android/` only reaches the user in a new release: raise `versionCode` and `versionName`, build with `android\build.cmd` and sign with the same key of `android/signing`.
- Every GitHub release has to include the release APK, named exactly `pokedex-ultra.apk`. The download link of the README and of the app points to the latest release, so a release without that file breaks it.
- Never publish the debug APK nor anything from `android/signing`.
