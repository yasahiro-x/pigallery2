<!--
Release notes of the next release, written while working on it (see AGENTS.md "Release notes").
Admins read this file in the app ("What's new" popup, about page; from the first heading on, without empty sections);
the release checklist turns it into the GitHub release (it adds New contributors and the Full Changelog link).
Write for users, keep it short, link issues and PRs in full: [#1234](https://github.com/bpatrik/pigallery2/issues/1234).
-->

## Breaking changes
- Sharing links are removed (rewrite fork): the share button, the sharing settings and all existing sharing links are gone. The database is rebuilt on the first start
- Maps are removed (rewrite fork): the map of the gallery and of the info panel, *.gpx tracks, GPX compression and the distance (`km-from:`) search are gone, and so are the Map settings. GPS coordinates and the place names (city, state, country) are still shown and the places are still searchable
- Faces are removed (rewrite fork): the Faces page, the face boxes of the lightbox, the person search (`person:`, `person-count`), the face filters and the Faces settings are gone. The names of the faces stay searchable as keywords, where the photo has them as keywords too. The database is rebuilt on the first start
- Uploads and downloads are removed (rewrite fork): the Upload menu item, drag and drop, the Upload settings, the zip download of a folder or search result (`Gallery.NavBar.enableDownloadZip`) and the Download item of the lightbox (shift + D) are gone. The lightbox still shows the original photos and videos
- The failed login log lines quote the user name (`for user:"admin"`), so a user name can't fake a log line. Fail2Ban filters that match up to the IP keep working [#519](https://github.com/bpatrik/pigallery2/issues/519)
- The example docker-compose files and the docs use this fork's image, `ghcr.io/yasahiro-x/pigallery2:rewrite` (rewrite fork; `amd64` only). Change the `image:` line of an existing docker-compose.yml to switch to it.

## Main new features
- The lightbox never shows a photo blurrier than the screen (rewrite fork): it loads the smallest preview with at least as many pixels as the photo takes on the screen, and the original when no preview has that many (`Gallery.Lightbox.loadFullImageIfPreviewTooSmall`, on by default). Before, it took the closest preview size, which could be smaller, and loaded the original only on screens over twice the largest preview
- Photos show faster in the lightbox (rewrite fork): a photo starts to load on the click, not after the opening animation, and the previous and the next three photos are preloaded (before, only the next one). The current photo loads first, then the one before and after it, then the rest
- Admins can delete a photo or video from the lightbox (rewrite fork): the trash can next to the info button (or the Delete key) deletes the file from the disk, with its thumbnails, its `.xmp` sidecar and its database entry, after a confirmation. On a read-only photo folder (e.g. a read-only Docker volume) it shows an error and changes nothing
- Folders can be sorted by their most recently modified photo or video, also in their subfolders (rewrite fork): pick "Recently modified first" under Folders in the sort menu. The choice applies to all folders and is remembered in the browser; the order of the photos does not change. The database is rebuilt on the first start: the photos are indexed again and the saved albums are lost
- JPEG XL (`.jxl`) photos are supported, if the libvips of your install can read them (PiGallery2 checks this at startup) [#1135](https://github.com/bpatrik/pigallery2/issues/1135)

## Under the hood
- Photo thumbnails and lightbox previews are AVIF instead of WebP (rewrite fork): tuned for drawings and line art, at about the size of the old WebP ones. `Media.Photo.quality` still sets the quality (AVIF gets it minus 25, so the default 80 makes AVIF 55), and `Media.Photo.smartSubsample` (on by default) keeps their colour at full resolution, so coloured lines stay sharp. Video thumbnails and animated GIFs stay WebP. The thumbnails are made again on first view (or by the Photo Converting job), and the Temp Folder Cleaning job removes the old WebP ones. If libvips can't encode AVIF (the startup log says so), they stay WebP
- Very tall or wide photos (e.g. long comic pages) get previews too (rewrite fork): they failed with "Processed image is too large for the HEIF format" (or WebP). Their previews are made at most 16383 px long, so they are narrower than the preview size
- Animated WebP and other animated photos (not GIFs) get a still thumbnail of their first frame (rewrite fork): all their frames were read and stacked into one long image, which used much more memory and failed with "heifsave: image too large"
- Indexing no longer fails with "Expression tree is too large" when a thousand or more photos or videos are gone from a folder since the last indexing (rewrite fork)
- Faster indexing of big folders (rewrite fork): several files of a folder are read at once, other files (e.g. `.txt`, `.db`, unfinished `.part` downloads) are skipped without touching the disk, and WebP photos are read once instead of three times
- The Photo Converting job makes several thumbnails at once (rewrite fork; one per CPU core but one, or `Media.Photo.concurrentThumbnailGenerationsLimit`); it used a single core before [#1184](https://github.com/bpatrik/pigallery2/issues/1184). A slow file (a big photo, a video) no longer holds back the others, and thumbnails are encoded with less effort: faster, for files a few percent bigger
- The Video Converting job skips WebM videos (rewrite fork): browsers play them as they are
- Big folders and search results open about 3x faster (rewrite fork): the server reads each thumbnail folder once instead of checking every thumbnail size of every photo on the disk, and packs the result in one pass
- The lightbox shows the largest thumbnail when the browser can't show the original photo (e.g. HEIC or TIFF outside Safari) instead of an empty screen (rewrite fork)
- AVIF and WebP photos: their keywords, rating, places and ISO are indexed now, and non-English camera names are read correctly (rewrite fork). Run the Indexing job to update photos that are already indexed
- Random order (the random link, random album covers) is about 5x faster on big galleries (rewrite fork)
- The SQLite database uses WAL mode (rewrite fork), so browsing doesn't wait for indexing. Keep the database folder on a local disk: WAL doesn't work on network shares (NFS, SMB)
- Logins no longer hold up the server (rewrite fork): checking a password used to block every other request for a moment. A wrong user name now takes as long to answer as a wrong password, so it no longer tells which user names exist
- A thumbnail is written to a temporary file first (rewrite fork), so a browser never gets a half-written one and a stopped job leaves no broken thumbnail behind
- A folder whose indexing fails half-way is indexed again next time (rewrite fork); before, it could count as up to date with photos missing
- The Photo and Video Converting jobs no longer skip files when the indexing adds or removes files while they run (rewrite fork)
- Faster indexing of folders with thousands of files (rewrite fork)

## Further changes
- A `config.json` of upstream PiGallery2 loads (rewrite fork): on start, the app removes the settings of the removed features from it (the Faces link of the top bar, the persons title of the lightbox, sorting by person count, the GPX jobs). Before, one such value reset the whole config to the defaults
- Thumbnails are sharp on high-DPI screens (phones, many laptops) (rewrite fork): the gallery picks the thumbnail size in device pixels, not CSS pixels [#1169](https://github.com/bpatrik/pigallery2/issues/1169)
- Extensions can declare the app versions they support (`"engines": {"pigallery2": ">=4.0.0-0 <5"}` in their `package.json`). The app doesn't load an extension on another version and says why in the log and in the extension's settings, where "Load on any app version" loads it anyway. An extension without a range loads as before. Switching an extension on or off in its settings now applies on save, without a restart [#1318](https://github.com/bpatrik/pigallery2/issues/1318)
- An extension that fails to start is logged and skipped, and the other extensions still load. Reloading, switching off or deleting an extension now removes everything it registered, also if its own clean up fails (its routes, buttons and messengers stayed before); its tables are no longer registered twice after a reload. An extension can no longer replace a messenger of the app or of another extension. Extensions can read the app version as `extension.apiVersion` [#1318](https://github.com/bpatrik/pigallery2/issues/1318)
- With "Loop Slideshow" on (the default), going back from the first photo of the lightbox now jumps to the last one too, with a loop icon like the one on the last photo
- On desktop, the search field grows (animated) into the free space of the top bar while you type in it
- The search suggestions also work in the middle of the search text: for the word before the cursor, also right after a `(`
- The search builder is easier to read: every group (and, or, some of) is a box with its own Add button, the rows line up, the delete buttons are quiet grey icons, ranges show both ends ("3 – 5"), and narrow screens put the value under the type instead of cutting off the row
- The text rows of the query builder (search dialog, albums, random link, user queries) suggest the values of their type while you type, e.g. only keywords in a Keyword row
- New [Fail2Ban guide](https://bpatrik.github.io/pigallery2/setup/advanced/fail2ban/) (also in the Portainer & NPM guide) to ban IPs that keep failing to log in [#519](https://github.com/bpatrik/pigallery2/issues/519)
- New `Server.Log.file` setting: PiGallery2 can also write its log to a file (ISO dates, no colours, rotated at 10 MB), e.g. for Fail2Ban on hosts without journald like Unraid [#519](https://github.com/bpatrik/pigallery2/issues/519)
- PiGallery2 warns (in the log and on the admin page) when a login comes through a reverse proxy that `Server.trustProxy` doesn't trust, as failed logins then show the proxy's IP
- New default theme: `modern` (Settings → Gallery → Themes; `classic` is the old look): deeper colors, no tile borders, gradients behind the texts over photos and softer motion. The built-in themes (`classic`, `modern`) are always up to date and read-only in the settings; add a new theme to customize one. The look of the gallery is now set by CSS variables (e.g. `--item-radius`, `--overlay-background`), so custom themes can change it with a few lines.

## Bug fixes
- Open pages no longer reload on their own shortly after a server start (rewrite fork): building the thumbnail list reordered the preview sizes in the config, which looked like an app upgrade to the browser
- The "every year" and "every month" date searches over the last day (e.g. `last-1-days:every-year`) find the photos again on the 1st of January and on the first day of a month (rewrite fork)
- Videos that don't store their length (e.g. WebM clips recorded in a browser or by a screen recorder) get a thumbnail, made from their first frame (rewrite fork)
- Subfolder covers whose thumbnails were not generated yet no longer stay grey until a page reload (rewrite fork): they load one after the other, like the photos, instead of all at once
- The search suggestions show up while typing on keyboards that send no key events (e.g. Samsung's), not only now and then
- Taking a suggestion with the right arrow puts the cursor after it and scrolls a long search text there
- The insert arrow of a search suggestion only fills it in, without searching; Escape closes the suggestions; a suggestion picked with the arrow keys stays picked when more suggestions arrive from the server
- The search suggestions follow the dark mode, and the grey inline hint no longer shows mixed-up text while you pick a suggestion
- Enter in an empty search bar no longer lists every photo, and the search bar clears when you go back to a folder
- A search that starts with a group in brackets and ends with another one (e.g. `(keyword:a or keyword:b) and 2-of:(caption:c position:d)`) is understood as written; the brackets got mixed up before, which changed the grouping and cut off the last letter
- A search or album that is too large for the database (mostly a "some of" query with many items and a high minimum) now says so and how to make it smaller, instead of "Unknown server error"
- The login page uses the standard autofill field names (`username`, `current-password`), so password managers fill both the user name and the password instead of the user name only [#1429](https://github.com/bpatrik/pigallery2/issues/1429)
- The info bar of a grid photo no longer leaves a line of the photo visible below it at some zoom levels
- Opening a photo that is cut by the bottom or top of the screen no longer makes the page jump: the lightbox opens from where the photo is
- Indexing no longer crashes and restarts the app on an empty or 1-byte photo file (Node 26, e.g. the Docker images) [#1408](https://github.com/bpatrik/pigallery2/issues/1408)
- Indexing logs a warning for a photo or video it can't read (e.g. a recording cut off by a dead battery, "moov atom not found"), instead of indexing it silently. The file still shows in the gallery [#1426](https://github.com/bpatrik/pigallery2/issues/1426)
- Indexing no longer fails a whole folder when a file is deleted during the scan or is a broken symlink: only that file is skipped
- Users and albums that filter by a relative date (e.g. this day in earlier years) now show the current day's folders, counts and covers, not the ones from the day they were first opened [#1405](https://github.com/bpatrik/pigallery2/issues/1405)
- When the OIDC provider denies the access or the OIDC login fails, the login page says so instead of showing a raw error [#1422](https://github.com/bpatrik/pigallery2/issues/1422)
- Error messages no longer tell normal users where the photos are on the server or what the database error was (only the server log and developers see that)
- A new install with an empty photo folder shows an empty gallery instead of "Error during listing the directory" (the folder still has to stay non-empty once photos are indexed, so an unmounted drive can't wipe the gallery)
<!-- TODO after this release: bump the Umbrel package (bpatrik/umbrel-apps branch add-pigallery2, getumbrel/umbrel-apps#6409) to this version
     and remove its note that the gallery shows an error until the Photos folder is connected (umbrel-app.yml: description and folderAccess note). -->

