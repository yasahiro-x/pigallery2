# Features

PiGallery 2 is a self-hosted directory-first photo gallery website.

[Try our live demo!](https://pigallery2.onrender.com/) (First load may take up to 60s while the server boots up)

## Key Features

### Photo Viewer
Nice photo viewer with an optional information panel that shows all important information about the photo.
![Photo Viewer](assets/lightbox.png)

### Advanced Searching
Supports full boolean logic with negation and exact or wildcard search. It also provides handy suggestions with autocomplete.
![Advanced Searching](assets/search.png)

#### Match Types
```bash
keyword:"John" # exact match
keyword:(John) # wildcard match
keyword:John # same as keyword:(John)
keyword!:John # negation
```

#### Supported Keywords
```text
Range queries:
date:2020
rating:5
resolution:1 (in MPX)

All possible range usage:
rating:4..6
rating=4
rating!>3
rating>3
rating!>=3
rating>=3
rating!<3
rating<3
rating!<=3
rating<=3

orientation:portrait
orientation:landscape

keyword:"house"
caption:"caption"
directory:"dir name/another dir"
file_name:"img.jpg"
position:"USA" # use city, state, country names
any_text:"apple" # searches for apple everywhere, "any_text:" can be omitted
last-4-days:every-week
last-4-days:every-month
last-4-days:every-year
last-4-days:2-days-ago
last-4-days:2-weeks-ago
last-4-days:2-months-ago
last-4-days:2-years-ago
```

#### Bool Expressions
```text
John and Kate # photos with "John" and "Kate" (any string match)
John Kate # same as "John and Kate"
John or Kate # photos with "John" or "Kate" (any string match)
2-of:(John, Kate, Steve) # lists photos that satisfy at least 2 out of the 3 names
```

### Folder Sorting
Add an empty file like `.order_[ORDER].pg2conf` to a folder to override the default sorting for that folder. It's not recursively applied to subfolders.
Replace `[ORDER]` with one of the following:

- `descending_name`
- `ascending_name`
- `descending_date`
- `ascending_date`
- `random`

### Video Playback
Supports `.mp4`, `.webm`, `.ogv`, and `.ogg` files.
![Video Playback](assets/video.png)

### Local Filters
Rich filter panel to further filter your directory or search results.
![Local Filters](assets/filters.png)

### Blog
Add `.md` files to your directory and the app will show them. You can tag sections in the `.md` files with `<!-- @pg-date <ISO_DATE> -->` to attach them to a date.
![Blog](assets/blog.png)

### Logical Albums
Create logical albums (Saved Search) from any search query.
![Logical Albums](assets/albums.png)

### Random Link
Create a link that serves a random photo from your gallery, useful for 3rd party applications like wallpaper changers.
![Random Link](assets/random_link.png)

### Rich Settings
Easy setup through a rich settings page.
![Settings](assets/settings.png)

### Per User Filter
Set up allow and block list filters for photos and for directories, for each user or the whole gallery. See [user rights](user-guide/user-rights.md#allow-and-block-lists).
![Per User Filter](assets/main_page.png)

### Photo Frame
Generate a photo frame link for the given directory or search result to automatically show and loop through photos.
Recommended usage with a [Kiosk app](https://www.fully-kiosk.com/).
Search for `(keyword:John or keyword:Kate) and last-7-days:every-year`, then Menu -> Tools -> Photo Frame.

### Extension support
Build your own extensions. Mostly server-side changes are supported with minimal UI modifications. You can add your own button to the photos and do whatever on the server side.  See: [Extension Development](development/extensions.md)
![Extension](assets/extension.png)
---

## Detailed Feature List

- **Supported Formats**:
    - Images: `jpg, jpeg, jpe, webp, png, gif, svg, avif, tiff, jxl*, dng*, arw*, heic*` (depends on the docker container's vips build)
    - Videos: `mp4, ogg, ogv, webm`
- **Rendering directories as is**:
    - Recursive subdirectories listing.
    - Nice grid layout for photos.
    - Shows tags/keywords, locations, and GPS coordinates.
    - On-demand rendering (on scroll).
- **On-the-fly Thumbnail Generation**:
    - Multiple sizes.
    - Prioritizes visible photos.
    - Saves thumbnails to TEMP folder.
    - Multi-core CPU support.
    - Hardware acceleration support (sharp).
- **Custom Lightbox**:
    - Full-screen photo and video viewing.
    - Keyboard navigation.
    - Low-res thumbnail while full image loads.
    - EXIF info panel.
    - Automatic slideshow.
    - Gesture support (swipe left, right, up).
- **Authentication options**:
    - No authentication.
    - Basic, built-in authentication.
    - OIDC (OpenID Connect) support [#1096](https://github.com/bpatrik/pigallery2/issues/1096)
- **Client-side Caching**: For directories and search results.
- **Photo Frame**:
    - Automatically show and loop through photos of a given directory or search result. [#1060](https://github.com/bpatrik/pigallery2/issues/1060)
- **Extensions**: Build your own extensions. See: [Extension Development](development/extensions.md)
- **Upload support**: Drag and drop allowed with per-directory whitelist. [#1118](https://github.com/bpatrik/pigallery2/issues/1118) 
- **Snappy Experience**: Indexes gallery to DB (SQLite, MySQL 8.0+ and MariaDB 10.6+ support).
- **Internationalization**: Full translation support.
- **Responsive Design**: Phone, tablet, and desktop support.
- **Installable (PWA)**: Install it on your phone as an app. See: [Apps & 3rd party tools](third-party.md)
- **Setup Page**: Easy configuration UI.
- **Random Photo URL**: For 3rd party integrations.
- **Video Support**:
    - Transcoding to `.mp4`.
    - Video thumbnails via ffmpeg/ffprobe.
- **Job Scheduling**: Task management for indexing, transcoding, etc.
- **Custom Configuration**: `.pg2conf` files for UI behavior modification.
- **Dockerized**: Easy deployment.
