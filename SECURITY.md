# SnapIntent privacy and security

## What stays on the device

The static app stores screenshot images, recognized text, corrections, tags, tasks, folders and derived features in IndexedDB. It saves the theme preference in localStorage. It runs recognition, captioning and search locally. The browser requests application files, language data, models and workers from the site serving the app. A host can still observe ordinary requests for these assets. Asset preparation during a build is a separate network operation.

The [Day 18 review](docs/06-review/day-18-privacy.md) records what was actually tested. Those checks cover specific synthetic workflows in Edge and do not guarantee the behavior of a modified build, a third-party host, extensions or the browser itself.

## Protecting screenshots

- Select **Always hide these previews until opened** before saving sensitive images. Automatic masking can miss private content, especially when a scan has little or no readable text. Choosing **Always show** overrides automatic masking.
- A cover limits accidental exposure. Anyone with access to the same browser profile can open and search covered items. Matching results, counts and favorites can reveal that an item exists. The app does not encrypt the library or require a login.
- Keep screenshots with real passwords, recovery codes or bank details out of shared devices and test reports. Text in a screenshot is untrusted. Review suggested categories, actions and deadlines before confirming them.

## Storage and deletion

Use the same site address and browser profile to return to a library. Site data can be cleared or evicted. The app has no backup import, restore or cloud recovery. Keep your original files. If a save fails because storage is full, keep the editor open while freeing space and retry. Unsaved edits can be lost on reload.

Deleting a screenshot removes its stored record, including its task and derived data. It does not remove the original file from the device. Other open views close the image when they receive the library update. This can discard another tab's unsaved draft. A suspended tab may receive updates late. This behavior is not a secure erase guarantee.

If another tab has changed the saved review fields or task, close and reopen the image before confirming deletion. Favorites, folder moves, last-viewed times and background feature updates do not trigger this conflict check.

## Reporting an issue

Use a private channel to contact the repository maintainer. Include the version, browser and steps to reproduce with fictional images. Do not post real screenshots, browser traces, database exports, OCR text or access credentials in public issues.
