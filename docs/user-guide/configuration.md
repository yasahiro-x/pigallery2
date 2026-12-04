# Pigallery 2 man page
pigallery2 uses [typeconfig](https://github.com/bpatrik/typeconfig) for configuration

`npm start -- --help` prints the following:

```
Usage: <appname> [options] 

Meta cli options: 
--help                           prints this manual 
--config-path                    sets the config file location 
--config-attachState             prints the value state (default, readonly, volatile, etc..) to the config file 
--config-attachDesc              prints description to the config file 
--config-rewrite-cli             updates the config file with the options from cli switches 
--config-rewrite-env             updates the config file with the options from environmental variables 
--config-string-enum             enums are stored as string in the config file (instead of numbers) 
--config-save-if-not-exist       creates config file if not exist 
--config-save-and-exist          creates config file and terminates 

<appname> can be configured through the configuration file, cli switches and environmental variables. 
All settings are case-sensitive. 
Example for setting config MyConf through cli: '<appname> --MyConf=5' 
and through env variable: 'SET MyConf=5' . 

Default values can be also overwritten by prefixing the options with 'default-', 
 like '<appname> --default-MyConf=5' and  'SET default-MyConf=5'

App CLI options: 
  --Server-applicationTitle                                                  (default: 'PiGallery 2')
  --Server-publicUrl                                                        If you access the page from local network it's good to know the public url for links. (default: '')
  --Server-urlBase                                                          If you access the gallery under a sub url (like: https://mydomain.com/myGallery), set it here. If it is not working you might miss the '/' from the beginning of the url. (default: '')
  --Server-apiPath                                                          PiGallery api path. (default: '/pgapi')
  --Server-customHTMLHead                                                   Injects the content of this between the <head></head> HTML tags of the app. (You can use it to add analytics or custom code to the app). (default: '')
  --Server-svgIcon-viewBox                                                  SVG path viewBox. See: https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox (default: '0 0 512 512')
  --Server-svgIcon-items                                                    Content elements (paths, circles, rects) of the SVG icon. Icons used on the map: fontawesome.com/icons. (default: '<path d="m185.92 0.042372c-3.1045 0.19567-6.2676 1.0899-9.1546 3.163-16.085-8.0588-25.565 1.6894-23.504 14.76-5.3047 4.0078-10.768 7.8463-6.3153 20.688-4.8283 4.5113-5.2702 11.17-1.2227 20.894-4.5731 7.1343-3.0927 13.944 1.4676 20.445-5.0506 10.26 3.7514 20.507 6.2389 23.943-0.99909 6.6761-0.49742 13.458 11.016 21.392-1.2207 10.005 5.7492 14.415 12.419 19.045 12.567 8.1824 17.213 7.2406 27.088 10.328l-0.13366-1.1862c-15.833 3e-3 -31.017 6.2997-42.211 17.506l-24.715 24.736c-11.194 11.206-26.378 17.503-42.211 17.506h-34.984c-32.972 3.6e-4 -59.702 26.751-59.701 59.749v179.24c3.6312e-4 32.997 26.729 59.746 59.701 59.747h358.21c32.972-3.6e-4 59.7-26.75 59.701-59.747v-179.24c-0.0162-23.02-13.245-43.983-34.008-53.889 3.0728-1.7781 5.0617-4.3071 6.7327-7.0379 4.1124-1.032 17.438-3.2179 20.159-14.327 7.7661-2.0112 13.273-6.2767 14.255-14.719 9.3465-4.8456 13.285-10.23 12.484-16.792 11.694-7.0704 9.9759-13.526 8.4511-19.912 9.9742-8.687 8.874-22.288-8.6236-26.461-3.1292-12.25-18.501-15.32-20.733-16.133-1.3931-4.0275-3.7026-7.9496-14.353-10.399-4.4451-8.3291-12.211-9.9464-20.904-9.9225-6.4476-10.379-14.548-6.8393-22.216-7.2124-9.6958-7.4917-13.951-3.6525-20.032-3.5572-11.02-6.8739-16.687-2.7782-24.497 0.86675l-6.6602-2.5355c-21.868 3.9146-38.57 22.031-45.765 31.84 0.78895-12.143-0.36806-36.764-14.606-53.831l-6.7327-2.3414c-3.6422-7.8167-5.3526-14.6-18.209-16.423-4.7287-3.9225-5.388-9.6636-17.627-10.162-3.9701-2.9861-7.0841-7.4205-11.972-9.091-2.5588-0.82206-5.6927-0.97346-9.6817 0.32356-6.6078-5.7069-13.63-9.3648-22.385-5.8437-9.7319-4.9749-14.082-3.5883-17.674-1.2668-1.3952-0.50821-7.2885-3.6439-14.018-4.1239-1.0094-0.071996-2.0376-0.084841-3.0724-0.019609zm1.017 13.578c10.104 0.93027 18.591 7.2129 24.705 11.86 3.989-1.297 1.8817-5.4748-0.67601-9.9264 7.4731 3.9321 13.922 8.2611 19.542 13.058 4.4921-1.7738-6e-3 -6.9333-1.6283-10.934 11.32 6.6532 15.299 11.732 19.277 16.811 4.96-2.1534 2.5609-6.4373 1.1326-10.368 7.9224 6.6257 11.087 12.731 14.482 18.808 2.4625-1.6331 5.6853-2.3301 4.5577-8.9008 5.1605 6.0597 8.5191 12.233 10.344 18.398 4.8979-1.076 4.6167-5.1376 5.7471-8.2459 4.8158 7.9142 7.0028 15.201 10.195 22.743 1.3502-0.38818 3.143-2.596 5.5002-6.3575 10.495 21.313 19.172 68.475-19.542 71.864-19.845-33.079-47.35-62.019-80.099-88.028 39.018 41.712 59.701 71.578 68.828 93.932-5.6123 8.2892-13.186 12.888-21.423 15.182h-31.496c-9.0855-1.8937-17.047-4.8048-21.968-6.9301 3.5034-0.26396 6.761-1.0578 8.553-3.265-2.8932-4.1339-16.942-6.6095-24.423-15.054 3.8384 0.62815 5.771 0.45179 8.3395-1.4727-7.7461-5.9015-16.277-11.759-20.149-18.339 3.0088 1.096 5.5764 2.7998 10.448 1.4943-6.3427-7.0404-13.489-13.382-17.696-22.065 4.1118 1.3877 8.4445 3.0751 10.271 1.9806-5.5926-6.9871-9.844-14.035-12.948-21.216 5.3821 2.7304 8.0206 3.0315 9.7326 2.5551-3.457-7.4192-8.6517-14.592-9.4172-22.461 3.6436 2.9772 7.3478 4.8776 10.904 3.8631-0.36036-4.7513-7.3377-10.044-8.4022-21.322 4.3234 2.0148 8.7693 4.2946 10.093 3.6768 0.9645-8.9987-0.93024-14.97-2.5963-20.967 9.547 3.3675 23.877 8.6978 23.48 7.6733zm202.89 68.954c-1.1657 3.2054-4.0535 6.0044-0.89552 10.015 5.3574-3.5486 11.898-6.1175 19.744-7.4399-5.0841 4.3081-3.1624 6.8795-2.228 9.7499 6.5043-2.4708 12.815-5.0123 23.175-5.0887-3.6187 2.0919-8.2066 3.8292-5.7902 8.6694 6.3098-1.3316 12.62-2.6636 25.565-0.47848-3.8128 2.0212-10.67 3.0443-8.2709 7.3281 7.289-0.095 15.142 0.67658 23.357 2.5689-4.9157 1.7295-9.1161 3.6077-6.8934 7.1673 7.6683 0.37321 18.204 1.0216 26.541 6.8085l-7.9768 3.8043c-0.96209 0.52956 13.473 5.5674 22.914 9.2263-5.2605 3.5839-10.415 6.8757-15.456 14.39 0.61731 1.3249 5.4871 2.4391 10.093 3.6768-8.059 7.9545-16.768 7.4235-20.131 10.928 2.0376 3.1622 6.0354 3.9567 10.836 4.0553-5.7375 5.5002-14.227 7.6885-21.64 11.148 1.0057 1.4663 3.2192 2.9338 9.0958 4.3043-6.9901 3.5039-14.773 6.1675-23.545 7.9223 0.73194 1.9166 5.0978 3.5087 9.1389 5.0907-8.7991 3.945-18.346 4.207-27.726 5.5201 2.9287 4.0367 5.9538 4.4791 8.9626 5.575-7.1926 2.5501-17.455 1.4514-27.215 1.0864 0.46776 2.1663 1.3155 3.4454 2.7961 4.6612h-13.75c-5.1274-1.4192-9.4503-2.9189-11.788-2.2747-0.0214 0.78201 0.12538 1.5366 0.37044 2.2747h-6.1841c-2.2143-0.16717-4.4175-0.45785-6.5995-0.87068-17.23-8.2945-37.615-23.515-35.198-47.897 21.35-11.254 56.342-20.728 113.06-27.679-41.792-1.1427-81.452 3.3317-117.9 15.905-27.674-27.57 9.2662-58.115 30.995-67.691-0.70716 4.3624-0.65582 7.2407 0.12836 8.4067 7.2901-3.7246 13.646-7.8991 22.418-10.864zm-186.04 100.82h69.97c7.9167 2e-3 15.508 3.1505 21.105 8.7538l24.717 24.736c16.798 16.816 39.584 26.262 63.343 26.259h34.984c16.486 1.9e-4 29.85 13.375 29.85 29.873v179.24c-1.9e-4 16.499-13.365 29.873-29.85 29.873h-358.21c-16.486-1.8e-4 -29.85-13.375-29.85-29.873v-179.24c1.88e-4 -16.499 13.365-29.873 29.85-29.873h34.984c23.739-0.0128 46.501-9.4579 63.285-26.259l24.775-24.736c5.582-5.5884 13.149-8.736 21.045-8.7538zm35.016 59.749c-57.625 0.10848-104.28 46.889-104.28 104.56 0 57.669 46.656 104.45 104.28 104.56 57.625-0.10848 104.28-46.889 104.28-104.56 0-57.669-46.656-104.45-104.28-104.56zm-164.18 29.873c-8.2429 9e-5 -14.925 6.6874-14.925 14.937 0.03875 8.2218 6.7096 14.866 14.925 14.866s14.886-6.6446 14.925-14.866c-9.1e-5 -8.2493-6.6823-14.937-14.925-14.937zm164.18 0c41.206 0.0135 74.603 33.447 74.603 74.684 0 41.238-33.397 74.671-74.603 74.684-41.206-0.0135-74.603-33.447-74.603-74.684 0-41.238 33.397-74.671 74.603-74.684z"/>')
  --Server-reloadClientOnServerUpdate                                       If set the UI will auto reload when client related config changed or the app was restarted (except when the UI shows the settings page). (default: true)
  --Server-hideSponsorLinks                                                 Hides the links that ask for supporting the development of PiGallery2 (on the about page and in the release notes). (default: false)
  --Server-sessionSecret                                                     (default: [])
  --Server-sessionTimeout                                                   Users kept logged in for this long time. (default: 604800000)
  --Server-trustProxy                                                       Which reverse proxies to trust for the client IP (X-Forwarded-For header), e.g. to log the real IP of failed logins for fail2ban. Behind a proxy on a private network (Docker, nginx, Nginx Proxy Manager) use "uniquelocal". "true" trusts every client, so anyone can fake their IP. For all valid values see: https://expressjs.com/en/guide/behind-proxies.html (default: 'false')
  --Server-port                                                             Port number. Port 80 is usually what you need. (default: 80)
  --Server-host                                                             Server will accept connections from this IPv6 or IPv4 address. (default: '0.0.0.0')
  --Server-Log-level                                                        Logging level. (default: 'info')
  --Server-Log-sqlLevel                                                     Logging level for SQL queries. (default: 'error')
  --Server-Log-file                                                         If set, the app also writes its log to this file (absolute or relative to the app's folder), e.g. for Fail2Ban. Lines have an ISO timestamp and no colours. Above 10 MB the file is renamed to .1 and a new one is started. Leave it empty to only log to the console. (default: '')
  --Server-Log-logServerTiming                                              If enabled, the app adds "Server-Timing" http header to the response. (default: false)
  --Users-authenticationRequired                                            Enables user management with login to password protect the gallery. (default: true)
  --Users-unAuthenticatedUserRole                                           Default user right when password protection is disabled. (default: 'Admin')
  --Users-oidc-enabled                                                       (default: false)
  --Users-oidc-displayName                                                  Shown on the login button (client-visible). (default: '')
  --Users-oidc-issuerUrl                                                    OIDC provider Issuer URL (default: '')
  --Users-oidc-clientId                                                      (default: '')
  --Users-oidc-clientSecret                                                  (default: '')
  --Users-oidc-redirectUri                                                  Full callback URL registered at the provider (e.g.: https://example.com/pgapi/auth/oidc/callback) (default: '')
  --Users-oidc-scopes                                                        (default: ["openid","profile","email"])
  --Users-oidc-usernameClaim                                                JWT claim to use for matching user name. Defaults to preferred_username; fallbacks to email if empty. (default: 'preferred_username')
  --Users-oidc-emailClaim                                                    (default: 'email')
  --Users-oidc-allowedDomains                                               If set, only identities with emails in these domains will be accepted. (default: [])
  --Users-oidc-autoCreateUser                                               If enabled, unknown users will be created on first login. If disabled, only existing app users can log in. (default: false)
  --Users-oidc-autoCreateUserRole                                           Role of the users that are created on their first OIDC login. (default: 'Guest')
  --Users-oidc-strictSecurity                                               Enable if not everyone at your OIDC provider is trusted. Users get linked to their provider account on first login and later only that account can log in as them. Only users up to "Max role for linking" can be linked. The email fallback requires a verified, full email. Unlink users in the user list, e.g. after reinstalling the provider. (default: false)
  --Users-oidc-strictLinkMaxRole                                            Highest role an existing, not yet linked app user can have to get linked on the first OIDC login. To link an admin: set this to Admin, log in with OIDC once, then set it back. (default: 'User')
  --Users-enforcedUsers                                                     Creates these users in the DB during startup if they do not exist. If a user with this name exist, it won't be overwritten, even if the role is different. (default: [])
  --Users-allowQuery                                                        Setting a non empty search query here will make the app to only SHOW photos and videos that match the query. You can override this at every user separately. (default: {"type":100,"value":""})
  --Users-blockQuery                                                        Setting a non empty search query here will make the app to HIDE photos and videos that match the query. You can override this at every user separately. (default: {"type":100,"value":""})
  --Users-allowDirectoryList                                                If not empty, the app only SHOWS directories (and the photos and videos in them) that match any of these directory searches. Parent directories of an allowed directory are still navigable, but their content is hidden. You can override this at every user separately. (default: [])
  --Users-blockDirectoryList                                                The app HIDES directories (and the photos and videos in them) that match any of these directory searches. Use a glob match (e.g.: /photos/private/*) to block a directory with all of its subdirectories. You can override this at every user separately. (default: [])
  --Users-suppressDefUserWarn                                               if true, the app won't show a warning for using the default user. (default: false)
  --Gallery-enableCache                                                     Caches directory contents and search results for better performance. (default: true)
  --Gallery-enableDirectorySortingByDate                                    If enabled, directories will be sorted by date, like photos, otherwise by name. Directory date is the last modification time of that directory not the creation date of the oldest photo. (default: false)
  --Gallery-ignoreTimestampOffset                                           If enabled, timestamp offsets are ignored, meaning that the local times of pictures are used for searching, sorting and grouping. If disabled, global time is used and pictures with no timestamp are assumed to be in UTC (offset +00:00). (default: true)
  --Gallery-enableOnScrollThumbnailPrioritising                             Those thumbnails will be rendered first that are in view. (default: true)
  --Gallery-NavBar-enableDownloadZip                                        Enable zipped download of the listed directory or search results. (default: true)
  --Gallery-NavBar-enableDirectoryFlattening                                Adds a button to flatten the file structure, by listing the content of all subdirectories. (Won't work if the gallery has multiple folders with the same path.) (default: false)
  --Gallery-NavBar-defaultGidSize                                           Default grid size that is used to render photos and videos. (default: 'medium')
  --Gallery-NavBar-showItemCount                                            Shows the number photos and videos on the navigation bar. (default: true)
  --Gallery-NavBar-links                                                    Visible links in the top menu. (default: [{"type":1},{"type":3}])
  --Gallery-NavBar-NavbarShowDelay                                          Ratio of the page height, you need to scroll to show the navigation bar. (default: 0.3)
  --Gallery-NavBar-NavbarHideDelay                                          Ratio of the page height, you need to scroll to hide the navigation bar. (default: 0.15)
  --Gallery-NavBar-showScrollUpButton                                       Set when the floating scroll-up button should be visible. (default: 'mobileOnly')
  --Gallery-NavBar-showScrollLabel                                          Set when the label (e.g.: month and year) of the first visible photo should be shown next to the scrollbar while scrolling. Date: only if the photos are ordered by date. Always: for every order except random. (default: 'always')
  --Gallery-NavBar-SortingGrouping-defaultPhotoSortingMethod-method          (default: 'Date')
  --Gallery-NavBar-SortingGrouping-defaultPhotoSortingMethod-ascending       (default: true)
  --Gallery-NavBar-SortingGrouping-defaultSearchSortingMethod-method         (default: 'Date')
  --Gallery-NavBar-SortingGrouping-defaultSearchSortingMethod-ascending      (default: false)
  --Gallery-NavBar-SortingGrouping-defaultPhotoGroupingMethod-method         (default: 'Date')
  --Gallery-NavBar-SortingGrouping-defaultPhotoGroupingMethod-ascending      (default: true)
  --Gallery-NavBar-SortingGrouping-defaultSearchGroupingMethod-method        (default: 'Date')
  --Gallery-NavBar-SortingGrouping-defaultSearchGroupingMethod-ascending     (default: false)
  --Gallery-captionFirstNaming                                              Show the caption (IPTC 120) tags from the EXIF data instead of the filenames. (default: false)
  --Gallery-Lightbox-slideshowSpeed                                         Default time interval for displaying a photo in the slide show. (default: 5)
  --Gallery-Lightbox-captionAlwaysOn                                        If enabled, lightbox will always show caption by default, not only on hover. (default: false)
  --Gallery-Lightbox-loopVideos                                             If enabled, lightbox will loop videos by default. (default: false)
  --Gallery-Lightbox-loopSlideshow                                          If enabled, the lightbox starts over from the first photo after the last one, and going back from the first photo jumps to the last one. (default: true)
  --Gallery-Lightbox-loadFullImageOnZoom                                    Enables loading the full resolution image on zoom in the lightbox (preview). (default: true)
  --Gallery-Lightbox-loadFullImageIfPreviewTooSmall                         When enabled, the lightbox will load the full resolution image if all available preview thumbnails are too small for the current view. (default: true)
  --Gallery-Lightbox-Titles-topLeftTitle                                     (default: [6])
  --Gallery-Lightbox-Titles-topLeftSubtitle                                  (default: [5])
  --Gallery-Lightbox-Titles-bottomLeftTitle                                  (default: [10,9])
  --Gallery-Lightbox-Titles-bottomLeftSubtitle                               (default: [7])
  --Gallery-Themes-enabled                                                  Enable themes and color modes. (default: true)
  --Gallery-Themes-defaultMode                                              Sets the default theme mode that is used for the application. (default: 'auto')
  --Gallery-Themes-selectedTheme                                            Selected theme to use on the site. (default: 'modern')
  --Gallery-Themes-availableThemes                                          Adds these CSS settings as it is to the end of the body tag of the page. (default: [{"name":"classic","theme":":root nav.navbar {\n--bs-navbar-color: rgba(255, 255, 255, 0.55);\n--bs-navbar-hover-color: rgba(255, 255, 255, 0.75);\n--bs-navbar-disabled-color: rgba(255, 255, 255, 0.25);\n--bs-navbar-active-color: #fff;\n--bs-navbar-brand-color: #fff;\n--bs-navbar-brand-hover-color: #fff;\n--bs-bg-opacity: 1;\nbackground-color: rgba(var(--bs-dark-rgb), var(--bs-bg-opacity)) !important;\n}"},{"name":"modern","theme":"/* light: a white page; darker borders and loading tiles than in Bootstrap */\nhtml:not([data-bs-theme=dark]) {\n  --bs-border-color: #d4d4d8;\n  --item-background: #e4e4e7;\n}\n/* a switch that is off: a darker knob and border than in Bootstrap */\nhtml:not([data-bs-theme=dark]) .form-switch .form-check-input:not(:checked):not(:focus) {\n  border-color: #a1a1aa;\n  --bs-form-switch-bg: url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='3' fill='rgba%280, 0, 0, 0.55%29'/%3e%3c/svg%3e\");\n}\n[data-bs-theme=dark] .form-switch .form-check-input:not(:checked):not(:focus) {\n  border-color: #71717a;\n  --bs-form-switch-bg: url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='3' fill='rgba%28255, 255, 255, 0.6%29'/%3e%3c/svg%3e\");\n}\n/* navbar links (e.g. Share): darker than the 65% of Bootstrap */\n.navbar {\n  --bs-navbar-color: rgba(var(--bs-emphasis-color-rgb), .8);\n}\n[data-bs-theme=dark] {\n  --bs-body-bg: #18181b;\n  --bs-body-bg-rgb: 24, 24, 27;\n  --bs-secondary-bg: #27272a;\n  --bs-secondary-bg-rgb: 39, 39, 42;\n  --bs-tertiary-bg: #1f1f23;\n  --bs-tertiary-bg-rgb: 31, 31, 35;\n  --item-background: #2a2a2e;\n}\n:root {\n  accent-color: var(--bs-primary);\n  --item-border: 0;\n  --item-radius: .5rem;\n  --item-hover-scale: 100%;\n  --overlay-background: linear-gradient(transparent, rgba(0, 0, 0, .65));\n  --overlay-hover-background: linear-gradient(transparent, rgba(0, 0, 0, .85));\n  --overlay-text-shadow: 0 1px 2px rgba(0, 0, 0, .6);\n  --overlay-font-size: .875rem;\n  --overlay-button-background: rgba(0, 0, 0, .35);\n  --overlay-button-hover-background: rgba(0, 0, 0, .6);\n  --lightbox-title-background: transparent;\n  --lightbox-title-opacity: .9;\n  --lightbox-title-text-shadow: 0 1px 3px rgba(0, 0, 0, .8);\n  --popover-border: 1px solid var(--bs-border-color);\n  --popover-shadow: 0 1px 2px rgba(0, 0, 0, .12), 0 8px 24px rgba(0, 0, 0, .18);\n  --separator-color: var(--bs-border-color);\n  --transition-easing: cubic-bezier(.2, .8, .2, 1);\n}\n@media (prefers-reduced-motion: no-preference) {\n  :root {\n    --item-hover-image-scale: 104%;\n    --fade-in-duration: .3s;\n  }\n}"}])
  --Gallery-InlineBlogStartsOpen                                            Makes inline blog (*.md files content) auto-open. (default: false)
  --Gallery-TopBlogStartsOpen                                               Makes top blog (*.md files content) auto-open. (default: false)
  --Gallery-AutoUpdate-enable                                               Enable auto polling for new photos and videos in the gallery. (default: false)
  --Gallery-AutoUpdate-interval                                             Frequency of the auto polling in seconds. (default: 60)
  --Media-Video-enabled                                                      (default: true)
  --Media-Video-supportedFormatsWithTranscoding                             Video formats that are supported after transcoding (with the built-in ffmpeg support). (default: ["avi","mkv","mov","wmv","flv","mts","m2ts","mpg","3gp","m4v","mpeg","vob","divx","xvid","ts"])
  --Media-Video-supportedFormats                                            Video formats that are supported also without transcoding. Browser supported formats: https://www.w3schools.com/html/html5_video.asp (default: ["mp4","webm","ogv","ogg"])
  --Media-Video-transcoding-bitRate                                         Target bit rate of the output video will be scaled down to this. This should be less than the upload rate of your home server. (default: 5242880)
  --Media-Video-transcoding-resolution                                      The height of the output video will be scaled down to this, while keeping the aspect ratio. (default: 720)
  --Media-Video-transcoding-fps                                             Target frame per second (fps) of the output video will be scaled down to this. (default: 25)
  --Media-Video-transcoding-format                                           (default: 'mp4')
  --Media-Video-transcoding-mp4Codec                                         (default: 'libx264')
  --Media-Video-transcoding-webmCodec                                        (default: 'libvpx')
  --Media-Video-transcoding-crf                                             The range of the Constant Rate Factor (CRF) scale is 0–51, where 0 is lossless, 23 is the default, and 51 is worst quality possible. (default: 23)
  --Media-Video-transcoding-preset                                          A preset is a collection of options that will provide a certain encoding speed to compression ratio. A slower preset will provide better compression (compression is quality per filesize). (default: 'medium')
  --Media-Video-transcoding-customOutputOptions                             It will be sent to ffmpeg as it is, as custom output options. (default: [])
  --Media-Video-transcoding-customInputOptions                              It will be sent to ffmpeg as it is, as custom input options. (default: [])
  --Media-Photo-iconSize                                                    Icon size (used on the duplicates page). (default: 45)
  --Media-Photo-thumbnailSizes                                              Size of the thumbnails and photo previews. The best matching size will be used (smaller for photo and video thumbnail, bigger for photo preview). More sizes give better quality, but use more storage and CPU to render. If size is 240, that shorter side of the thumbnail will be 240 pixels. (default: [320,540,1080,2160])
  --Media-Photo-concurrentThumbnailGenerationsLimit                         By default the app uses the number of cpus -1 concurrent threads to generate thumbnails. Set this number higher than 0 to limit the number of concurrent threads. (default: 0)
  --Media-Photo-supportedFormats                                            Photo formats that are supported. Browser needs to support these formats natively. Also sharp (libvips) package should be able to convert these formats. (default: ["gif","jpeg","jpg","jpe","png","webp","svg","avif","heic","dng","arw","tiff","jxl"])
  --Media-Photo-useLanczos3                                                 if true, 'lanczos3' will used to scale photos, otherwise faster but lower quality 'nearest'. (default: true)
  --Media-Photo-quality                                                     Between 0-100. (default: 80)
  --Media-Photo-smartSubsample                                              Use high quality chroma subsampling in webp. See: https://sharp.pixelplumbing.com/api-output#webp. (default: true)
  --Media-Photo-sharpOptions                                                Add any sharp options here. They will be added to sharp constructor as raw params. See: https://sharp.pixelplumbing.com/api-constructor/. (default: {"test":444})
  --Media-Photo-animateGif                                                  Converts Gif to animated webp. (default: true)
  --Media-LivePhoto-enabled                                                 Pairs Apple Live Photo still images with their companion video clips using Content Identifier metadata. (default: true)
  --Media-folder                                                            Images are loaded from this folder (read permission required) (default: 'demo/images')
  --Media-tempFolder                                                        Thumbnails, converted photos, videos will be stored here (write permission required) (default: 'demo/tmp')
  --MetaFile-markdown                                                       Reads *.md files in a directory and shows the next to the map. (default: true)
  --MetaFile-pg2conf                                                        Reads *.pg2conf files (You can use it for custom sorting and saved search (albums)). (default: true)
  --MetaFile-supportedFormats                                               The app will read and process these files. (default: ["pg2conf","md"])
  --Album-enabled                                                            (default: true)
  --Album-readAccessMinRole                                                 Required minimum right to show the albums tab. (default: 'User')
  --Album-writeAccessMinRole                                                Required minimum right to create and delete albums. Albums are visible to every user who can list them. (default: 'Admin')
  --Search-enabled                                                          Enables searching. (default: true)
  --Search-searchCacheTimeout                                               Search cache timeout. (default: 3600000)
  --Search-AutoComplete-enabled                                             Show hints while typing search query. (default: true)
  --Search-AutoComplete-ItemsPerCategory-maxItems                           Maximum number autocomplete items shown at once. If there is not enough items to reach this value, it takes up to double of the individual items. (default: 20)
  --Search-AutoComplete-ItemsPerCategory-fileName                           Maximum number autocomplete items shown per photo category. (default: 2)
  --Search-AutoComplete-ItemsPerCategory-directory                          Maximum number autocomplete items shown per directory category. (default: 2)
  --Search-AutoComplete-ItemsPerCategory-caption                            Maximum number autocomplete items shown per caption category. (default: 3)
  --Search-AutoComplete-ItemsPerCategory-position                           Maximum number autocomplete items shown per position category. (default: 3)
  --Search-AutoComplete-ItemsPerCategory-keyword                            Maximum number autocomplete items shown per keyword category. (default: 5)
  --Search-AutoComplete-cacheTimeout                                        Autocomplete cache timeout.  (default: 3600000)
  --Search-maxMediaResult                                                   Maximum number of photos and videos that are listed in one search result. (default: 10000)
  --Search-maxDirectoryResult                                               Maximum number of directories that are listed in one search result. (default: 200)
  --Search-listDirectories                                                  Search returns also with directories, not just media. (default: false)
  --Search-listMetafiles                                                    Search also returns with metafiles from directories that contain a media file of the matched search result. (default: true)
  --RandomPhoto-enabled                                                     Enables random link generation. (default: true)
  --Extensions-enabled                                                       (default: true)
  --Extensions-repositoryUrl                                                Repository url that points to a list of extensions in .md format. (default: 'https://raw.githubusercontent.com/bpatrik/pigallery2/master/extension/REPOSITORY.md')
  --Extensions-folder                                                       Folder where the app stores all extensions. Individual extensions live in their own sub-folders. (default: 'extensions')
  --Extensions-cleanUpUnusedTables                                          Automatically removes all tables from the DB that are not used anymore. (default: true)
  --Upload-enabled                                                           (default: false)
  --Upload-minimumRole                                                      Minimum user role to enable file upload. (default: 'Admin')
  --Upload-enforcedDirectoryConfig                                          Only enable upload in folder where an ".uploader.pg2conf" is present in the folder. (default: false)
  --Upload-maxFileSizeMB                                                    Larger files are not uploaded. A reverse proxy in front of the gallery has its own limit (e.g. client_max_body_size of nginx): set it at least this high. (default: 500)
  --Upload-blockedExtensions                                                Files with these extensions cannot be uploaded, even if they are supported. *.pg2conf files control sorting, saved searches and upload permission of a folder, *.svg files can contain scripts. (default: ["pg2conf","svg"])
  --Database-type                                                           SQLite is recommended. MySQL needs version 8.0 or newer, MariaDB 10.6 or newer. (default: 'sqlite')
  --Database-dbFolder                                                       All file-based data will be stored here (sqlite database, job history data). (default: 'db')
  --Database-sqlite-DBFileName                                              Sqlite will save the db with this filename. (default: 'sqlite.db')
  --Database-sqlite-accentInsensitiveSearch                                 Search and autocomplete ignore the accents and the case of every letter (e.g. "padme" finds "Padmé"), like on MySQL. Without it SQLite ignores only the case of the English letters. Warning: it slows down the database significantly, text searches become several times slower. (default: false)
  --Database-mysql-host                                                      (default: 'localhost')
  --Database-mysql-port                                                      (default: 3306)
  --Database-mysql-database                                                  (default: 'pigallery2')
  --Database-mysql-username                                                  (default: '')
  --Database-mysql-password                                                  (default: '')
  --Indexing-cachedFolderTimeout                                            If there was no indexing in this time, it reindexes. (skipped if indexes are in DB and sensitivity is low). (default: 3600000)
  --Indexing-reIndexingSensitivity                                          Set the reindexing sensitivity. High value check the folders for change more often.  Setting to never only indexes if never indexed or explicit running the Indexing Job. (default: 'low')
  --Indexing-excludeFolderList                                              Folders to skip. A name (e.g.: temp*) matches folders anywhere, supports * and ? and is case-sensitive. 'a/b' is relative to the images folder, '/a/b' is an absolute path. (default: [".Trash-1000",".dtrash","$RECYCLE.BIN"])
  --Indexing-excludeFileList                                                Skip folders that contain a file with any of these names. (default: [])
  --Indexing-excludeFilenameList                                            Photos and videos to skip by file name. Supports * and ?, case-sensitive. E.g.: ._* or *.rm (default: [])
  --AlbumCover-SearchQuery                                                  Filters the sub-folders with this search query. If filter results no photo, the app will search again without the filter. (default: {"type":100,"value":""})
  --AlbumCover-Sorting                                                      If multiple cover is available sorts them by these methods and selects the first one. Using random sorting does not allow to use any other sorting method. (default: [{"method":30,"ascending":false},{"method":20,"ascending":false}])
  --Duplicates-listingLimit                                                 Maximum number of duplicates to list. (default: 1000)
  --Messaging-Email-emailFrom                                               Some services do not allow sending from random e-mail addresses. Set this accordingly. (default: 'noreply@pigallery2.com')
  --Messaging-Email-smtp-host                                               SMTP host server (default: '')
  --Messaging-Email-smtp-port                                               SMTP server's port (default: 587)
  --Messaging-Email-smtp-secure                                             Is the connection secure. See https://nodemailer.com/smtp/#tls-options for more details (default: false)
  --Messaging-Email-smtp-requireTLS                                         if this is true and secure is false then Nodemailer (used library in the background) tries to use STARTTLS. See https://nodemailer.com/smtp/#tls-options for more details (default: true)
  --Messaging-Email-smtp-user                                               User to connect to the SMTP server. (default: '')
  --Messaging-Email-smtp-password                                           Password to connect to the SMTP server. (default: '')
  --Jobs-maxSavedProgress                                                   Job history size. (default: 20)
  --Jobs-mediaProcessingBatchSize                                           Jobs load this many photos or videos from the DB for processing at once. (default: 1000)
  --Jobs-scheduled                                                           (default: [{"name":"Indexing","jobName":"Indexing","config":{"indexChangesOnly":true},"allowParallelRun":false,"trigger":{"type":1,"periodicity":7,"atTime":0}},{"name":"Album Cover Filling","jobName":"Album Cover Filling","config":{},"allowParallelRun":false,"trigger":{"type":4,"periodicity":7,"atTime":0,"afterScheduleName":"Indexing"}},{"name":"Photo Converting","jobName":"Photo Converting","config":{"sizes":[320],"maxVideoSize":800,"indexedOnly":true},"allowParallelRun":false,"trigger":{"type":4,"periodicity":7,"atTime":0,"afterScheduleName":"Album Cover Filling"}},{"name":"Video Converting","jobName":"Video Converting","config":{"indexedOnly":true},"allowParallelRun":false,"trigger":{"type":4,"periodicity":7,"atTime":0,"afterScheduleName":"Photo Converting"}},{"name":"Temp Folder Cleaning","jobName":"Temp Folder Cleaning","config":{"indexedOnly":true},"allowParallelRun":false,"trigger":{"type":4,"periodicity":7,"atTime":0,"afterScheduleName":"Video Converting"}}])

Environmental variables: 
  Server-applicationTitle                                                (default: 'PiGallery 2')
  Server-publicUrl                                                      If you access the page from local network it's good to know the public url for links. (default: '')
  Server-urlBase                                                        If you access the gallery under a sub url (like: https://mydomain.com/myGallery), set it here. If it is not working you might miss the '/' from the beginning of the url. (default: '')
  Server-apiPath                                                        PiGallery api path. (default: '/pgapi')
  Server-customHTMLHead                                                 Injects the content of this between the <head></head> HTML tags of the app. (You can use it to add analytics or custom code to the app). (default: '')
  Server-svgIcon-viewBox                                                SVG path viewBox. See: https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox (default: '0 0 512 512')
  Server-svgIcon-items                                                  Content elements (paths, circles, rects) of the SVG icon. Icons used on the map: fontawesome.com/icons. (default: '<path d="m185.92 0.042372c-3.1045 0.19567-6.2676 1.0899-9.1546 3.163-16.085-8.0588-25.565 1.6894-23.504 14.76-5.3047 4.0078-10.768 7.8463-6.3153 20.688-4.8283 4.5113-5.2702 11.17-1.2227 20.894-4.5731 7.1343-3.0927 13.944 1.4676 20.445-5.0506 10.26 3.7514 20.507 6.2389 23.943-0.99909 6.6761-0.49742 13.458 11.016 21.392-1.2207 10.005 5.7492 14.415 12.419 19.045 12.567 8.1824 17.213 7.2406 27.088 10.328l-0.13366-1.1862c-15.833 3e-3 -31.017 6.2997-42.211 17.506l-24.715 24.736c-11.194 11.206-26.378 17.503-42.211 17.506h-34.984c-32.972 3.6e-4 -59.702 26.751-59.701 59.749v179.24c3.6312e-4 32.997 26.729 59.746 59.701 59.747h358.21c32.972-3.6e-4 59.7-26.75 59.701-59.747v-179.24c-0.0162-23.02-13.245-43.983-34.008-53.889 3.0728-1.7781 5.0617-4.3071 6.7327-7.0379 4.1124-1.032 17.438-3.2179 20.159-14.327 7.7661-2.0112 13.273-6.2767 14.255-14.719 9.3465-4.8456 13.285-10.23 12.484-16.792 11.694-7.0704 9.9759-13.526 8.4511-19.912 9.9742-8.687 8.874-22.288-8.6236-26.461-3.1292-12.25-18.501-15.32-20.733-16.133-1.3931-4.0275-3.7026-7.9496-14.353-10.399-4.4451-8.3291-12.211-9.9464-20.904-9.9225-6.4476-10.379-14.548-6.8393-22.216-7.2124-9.6958-7.4917-13.951-3.6525-20.032-3.5572-11.02-6.8739-16.687-2.7782-24.497 0.86675l-6.6602-2.5355c-21.868 3.9146-38.57 22.031-45.765 31.84 0.78895-12.143-0.36806-36.764-14.606-53.831l-6.7327-2.3414c-3.6422-7.8167-5.3526-14.6-18.209-16.423-4.7287-3.9225-5.388-9.6636-17.627-10.162-3.9701-2.9861-7.0841-7.4205-11.972-9.091-2.5588-0.82206-5.6927-0.97346-9.6817 0.32356-6.6078-5.7069-13.63-9.3648-22.385-5.8437-9.7319-4.9749-14.082-3.5883-17.674-1.2668-1.3952-0.50821-7.2885-3.6439-14.018-4.1239-1.0094-0.071996-2.0376-0.084841-3.0724-0.019609zm1.017 13.578c10.104 0.93027 18.591 7.2129 24.705 11.86 3.989-1.297 1.8817-5.4748-0.67601-9.9264 7.4731 3.9321 13.922 8.2611 19.542 13.058 4.4921-1.7738-6e-3 -6.9333-1.6283-10.934 11.32 6.6532 15.299 11.732 19.277 16.811 4.96-2.1534 2.5609-6.4373 1.1326-10.368 7.9224 6.6257 11.087 12.731 14.482 18.808 2.4625-1.6331 5.6853-2.3301 4.5577-8.9008 5.1605 6.0597 8.5191 12.233 10.344 18.398 4.8979-1.076 4.6167-5.1376 5.7471-8.2459 4.8158 7.9142 7.0028 15.201 10.195 22.743 1.3502-0.38818 3.143-2.596 5.5002-6.3575 10.495 21.313 19.172 68.475-19.542 71.864-19.845-33.079-47.35-62.019-80.099-88.028 39.018 41.712 59.701 71.578 68.828 93.932-5.6123 8.2892-13.186 12.888-21.423 15.182h-31.496c-9.0855-1.8937-17.047-4.8048-21.968-6.9301 3.5034-0.26396 6.761-1.0578 8.553-3.265-2.8932-4.1339-16.942-6.6095-24.423-15.054 3.8384 0.62815 5.771 0.45179 8.3395-1.4727-7.7461-5.9015-16.277-11.759-20.149-18.339 3.0088 1.096 5.5764 2.7998 10.448 1.4943-6.3427-7.0404-13.489-13.382-17.696-22.065 4.1118 1.3877 8.4445 3.0751 10.271 1.9806-5.5926-6.9871-9.844-14.035-12.948-21.216 5.3821 2.7304 8.0206 3.0315 9.7326 2.5551-3.457-7.4192-8.6517-14.592-9.4172-22.461 3.6436 2.9772 7.3478 4.8776 10.904 3.8631-0.36036-4.7513-7.3377-10.044-8.4022-21.322 4.3234 2.0148 8.7693 4.2946 10.093 3.6768 0.9645-8.9987-0.93024-14.97-2.5963-20.967 9.547 3.3675 23.877 8.6978 23.48 7.6733zm202.89 68.954c-1.1657 3.2054-4.0535 6.0044-0.89552 10.015 5.3574-3.5486 11.898-6.1175 19.744-7.4399-5.0841 4.3081-3.1624 6.8795-2.228 9.7499 6.5043-2.4708 12.815-5.0123 23.175-5.0887-3.6187 2.0919-8.2066 3.8292-5.7902 8.6694 6.3098-1.3316 12.62-2.6636 25.565-0.47848-3.8128 2.0212-10.67 3.0443-8.2709 7.3281 7.289-0.095 15.142 0.67658 23.357 2.5689-4.9157 1.7295-9.1161 3.6077-6.8934 7.1673 7.6683 0.37321 18.204 1.0216 26.541 6.8085l-7.9768 3.8043c-0.96209 0.52956 13.473 5.5674 22.914 9.2263-5.2605 3.5839-10.415 6.8757-15.456 14.39 0.61731 1.3249 5.4871 2.4391 10.093 3.6768-8.059 7.9545-16.768 7.4235-20.131 10.928 2.0376 3.1622 6.0354 3.9567 10.836 4.0553-5.7375 5.5002-14.227 7.6885-21.64 11.148 1.0057 1.4663 3.2192 2.9338 9.0958 4.3043-6.9901 3.5039-14.773 6.1675-23.545 7.9223 0.73194 1.9166 5.0978 3.5087 9.1389 5.0907-8.7991 3.945-18.346 4.207-27.726 5.5201 2.9287 4.0367 5.9538 4.4791 8.9626 5.575-7.1926 2.5501-17.455 1.4514-27.215 1.0864 0.46776 2.1663 1.3155 3.4454 2.7961 4.6612h-13.75c-5.1274-1.4192-9.4503-2.9189-11.788-2.2747-0.0214 0.78201 0.12538 1.5366 0.37044 2.2747h-6.1841c-2.2143-0.16717-4.4175-0.45785-6.5995-0.87068-17.23-8.2945-37.615-23.515-35.198-47.897 21.35-11.254 56.342-20.728 113.06-27.679-41.792-1.1427-81.452 3.3317-117.9 15.905-27.674-27.57 9.2662-58.115 30.995-67.691-0.70716 4.3624-0.65582 7.2407 0.12836 8.4067 7.2901-3.7246 13.646-7.8991 22.418-10.864zm-186.04 100.82h69.97c7.9167 2e-3 15.508 3.1505 21.105 8.7538l24.717 24.736c16.798 16.816 39.584 26.262 63.343 26.259h34.984c16.486 1.9e-4 29.85 13.375 29.85 29.873v179.24c-1.9e-4 16.499-13.365 29.873-29.85 29.873h-358.21c-16.486-1.8e-4 -29.85-13.375-29.85-29.873v-179.24c1.88e-4 -16.499 13.365-29.873 29.85-29.873h34.984c23.739-0.0128 46.501-9.4579 63.285-26.259l24.775-24.736c5.582-5.5884 13.149-8.736 21.045-8.7538zm35.016 59.749c-57.625 0.10848-104.28 46.889-104.28 104.56 0 57.669 46.656 104.45 104.28 104.56 57.625-0.10848 104.28-46.889 104.28-104.56 0-57.669-46.656-104.45-104.28-104.56zm-164.18 29.873c-8.2429 9e-5 -14.925 6.6874-14.925 14.937 0.03875 8.2218 6.7096 14.866 14.925 14.866s14.886-6.6446 14.925-14.866c-9.1e-5 -8.2493-6.6823-14.937-14.925-14.937zm164.18 0c41.206 0.0135 74.603 33.447 74.603 74.684 0 41.238-33.397 74.671-74.603 74.684-41.206-0.0135-74.603-33.447-74.603-74.684 0-41.238 33.397-74.671 74.603-74.684z"/>')
  Server-reloadClientOnServerUpdate                                     If set the UI will auto reload when client related config changed or the app was restarted (except when the UI shows the settings page). (default: true)
  Server-hideSponsorLinks                                               Hides the links that ask for supporting the development of PiGallery2 (on the about page and in the release notes). (default: false)
  Server-sessionSecret                                                   (default: [])
  Server-sessionTimeout                                                 Users kept logged in for this long time. (default: 604800000)
  Server-trustProxy                                                     Which reverse proxies to trust for the client IP (X-Forwarded-For header), e.g. to log the real IP of failed logins for fail2ban. Behind a proxy on a private network (Docker, nginx, Nginx Proxy Manager) use "uniquelocal". "true" trusts every client, so anyone can fake their IP. For all valid values see: https://expressjs.com/en/guide/behind-proxies.html (default: 'false')
  Server-port                                                           Port number. Port 80 is usually what you need. (default: 80)
  PORT                                                                   same as Server-port
  Server-host                                                           Server will accept connections from this IPv6 or IPv4 address. (default: '0.0.0.0')
  Server-Log-level                                                      Logging level. (default: 'info')
  Server-Log-sqlLevel                                                   Logging level for SQL queries. (default: 'error')
  Server-Log-file                                                       If set, the app also writes its log to this file (absolute or relative to the app's folder), e.g. for Fail2Ban. Lines have an ISO timestamp and no colours. Above 10 MB the file is renamed to .1 and a new one is started. Leave it empty to only log to the console. (default: '')
  Server-Log-logServerTiming                                            If enabled, the app adds "Server-Timing" http header to the response. (default: false)
  Users-authenticationRequired                                          Enables user management with login to password protect the gallery. (default: true)
  Users-unAuthenticatedUserRole                                         Default user right when password protection is disabled. (default: 'Admin')
  Users-oidc-enabled                                                     (default: false)
  Users-oidc-displayName                                                Shown on the login button (client-visible). (default: '')
  Users-oidc-issuerUrl                                                  OIDC provider Issuer URL (default: '')
  Users-oidc-clientId                                                    (default: '')
  Users-oidc-clientSecret                                                (default: '')
  Users-oidc-redirectUri                                                Full callback URL registered at the provider (e.g.: https://example.com/pgapi/auth/oidc/callback) (default: '')
  Users-oidc-scopes                                                      (default: ["openid","profile","email"])
  Users-oidc-usernameClaim                                              JWT claim to use for matching user name. Defaults to preferred_username; fallbacks to email if empty. (default: 'preferred_username')
  Users-oidc-emailClaim                                                  (default: 'email')
  Users-oidc-allowedDomains                                             If set, only identities with emails in these domains will be accepted. (default: [])
  Users-oidc-autoCreateUser                                             If enabled, unknown users will be created on first login. If disabled, only existing app users can log in. (default: false)
  Users-oidc-autoCreateUserRole                                         Role of the users that are created on their first OIDC login. (default: 'Guest')
  Users-oidc-strictSecurity                                             Enable if not everyone at your OIDC provider is trusted. Users get linked to their provider account on first login and later only that account can log in as them. Only users up to "Max role for linking" can be linked. The email fallback requires a verified, full email. Unlink users in the user list, e.g. after reinstalling the provider. (default: false)
  Users-oidc-strictLinkMaxRole                                          Highest role an existing, not yet linked app user can have to get linked on the first OIDC login. To link an admin: set this to Admin, log in with OIDC once, then set it back. (default: 'User')
  Users-enforcedUsers                                                   Creates these users in the DB during startup if they do not exist. If a user with this name exist, it won't be overwritten, even if the role is different. (default: [])
  Users-allowQuery                                                      Setting a non empty search query here will make the app to only SHOW photos and videos that match the query. You can override this at every user separately. (default: {"type":100,"value":""})
  Users-blockQuery                                                      Setting a non empty search query here will make the app to HIDE photos and videos that match the query. You can override this at every user separately. (default: {"type":100,"value":""})
  Users-allowDirectoryList                                              If not empty, the app only SHOWS directories (and the photos and videos in them) that match any of these directory searches. Parent directories of an allowed directory are still navigable, but their content is hidden. You can override this at every user separately. (default: [])
  Users-blockDirectoryList                                              The app HIDES directories (and the photos and videos in them) that match any of these directory searches. Use a glob match (e.g.: /photos/private/*) to block a directory with all of its subdirectories. You can override this at every user separately. (default: [])
  Users-suppressDefUserWarn                                             if true, the app won't show a warning for using the default user. (default: false)
  Gallery-enableCache                                                   Caches directory contents and search results for better performance. (default: true)
  Gallery-enableDirectorySortingByDate                                  If enabled, directories will be sorted by date, like photos, otherwise by name. Directory date is the last modification time of that directory not the creation date of the oldest photo. (default: false)
  Gallery-ignoreTimestampOffset                                         If enabled, timestamp offsets are ignored, meaning that the local times of pictures are used for searching, sorting and grouping. If disabled, global time is used and pictures with no timestamp are assumed to be in UTC (offset +00:00). (default: true)
  Gallery-enableOnScrollThumbnailPrioritising                           Those thumbnails will be rendered first that are in view. (default: true)
  Gallery-NavBar-enableDownloadZip                                      Enable zipped download of the listed directory or search results. (default: true)
  Gallery-NavBar-enableDirectoryFlattening                              Adds a button to flatten the file structure, by listing the content of all subdirectories. (Won't work if the gallery has multiple folders with the same path.) (default: false)
  Gallery-NavBar-defaultGidSize                                         Default grid size that is used to render photos and videos. (default: 'medium')
  Gallery-NavBar-showItemCount                                          Shows the number photos and videos on the navigation bar. (default: true)
  Gallery-NavBar-links                                                  Visible links in the top menu. (default: [{"type":1},{"type":3}])
  Gallery-NavBar-NavbarShowDelay                                        Ratio of the page height, you need to scroll to show the navigation bar. (default: 0.3)
  Gallery-NavBar-NavbarHideDelay                                        Ratio of the page height, you need to scroll to hide the navigation bar. (default: 0.15)
  Gallery-NavBar-showScrollUpButton                                     Set when the floating scroll-up button should be visible. (default: 'mobileOnly')
  Gallery-NavBar-showScrollLabel                                        Set when the label (e.g.: month and year) of the first visible photo should be shown next to the scrollbar while scrolling. Date: only if the photos are ordered by date. Always: for every order except random. (default: 'always')
  Gallery-NavBar-SortingGrouping-defaultPhotoSortingMethod-method        (default: 'Date')
  Gallery-NavBar-SortingGrouping-defaultPhotoSortingMethod-ascending     (default: true)
  Gallery-NavBar-SortingGrouping-defaultSearchSortingMethod-method       (default: 'Date')
  Gallery-NavBar-SortingGrouping-defaultSearchSortingMethod-ascending    (default: false)
  Gallery-NavBar-SortingGrouping-defaultPhotoGroupingMethod-method       (default: 'Date')
  Gallery-NavBar-SortingGrouping-defaultPhotoGroupingMethod-ascending    (default: true)
  Gallery-NavBar-SortingGrouping-defaultSearchGroupingMethod-method      (default: 'Date')
  Gallery-NavBar-SortingGrouping-defaultSearchGroupingMethod-ascending   (default: false)
  Gallery-captionFirstNaming                                            Show the caption (IPTC 120) tags from the EXIF data instead of the filenames. (default: false)
  Gallery-Lightbox-slideshowSpeed                                       Default time interval for displaying a photo in the slide show. (default: 5)
  Gallery-Lightbox-captionAlwaysOn                                      If enabled, lightbox will always show caption by default, not only on hover. (default: false)
  Gallery-Lightbox-loopVideos                                           If enabled, lightbox will loop videos by default. (default: false)
  Gallery-Lightbox-loopSlideshow                                        If enabled, the lightbox starts over from the first photo after the last one, and going back from the first photo jumps to the last one. (default: true)
  Gallery-Lightbox-loadFullImageOnZoom                                  Enables loading the full resolution image on zoom in the lightbox (preview). (default: true)
  Gallery-Lightbox-loadFullImageIfPreviewTooSmall                       When enabled, the lightbox will load the full resolution image if all available preview thumbnails are too small for the current view. (default: true)
  Gallery-Lightbox-Titles-topLeftTitle                                   (default: [6])
  Gallery-Lightbox-Titles-topLeftSubtitle                                (default: [5])
  Gallery-Lightbox-Titles-bottomLeftTitle                                (default: [10,9])
  Gallery-Lightbox-Titles-bottomLeftSubtitle                             (default: [7])
  Gallery-Themes-enabled                                                Enable themes and color modes. (default: true)
  Gallery-Themes-defaultMode                                            Sets the default theme mode that is used for the application. (default: 'auto')
  Gallery-Themes-selectedTheme                                          Selected theme to use on the site. (default: 'modern')
  Gallery-Themes-availableThemes                                        Adds these CSS settings as it is to the end of the body tag of the page. (default: [{"name":"classic","theme":":root nav.navbar {\n--bs-navbar-color: rgba(255, 255, 255, 0.55);\n--bs-navbar-hover-color: rgba(255, 255, 255, 0.75);\n--bs-navbar-disabled-color: rgba(255, 255, 255, 0.25);\n--bs-navbar-active-color: #fff;\n--bs-navbar-brand-color: #fff;\n--bs-navbar-brand-hover-color: #fff;\n--bs-bg-opacity: 1;\nbackground-color: rgba(var(--bs-dark-rgb), var(--bs-bg-opacity)) !important;\n}"},{"name":"modern","theme":"/* light: a white page; darker borders and loading tiles than in Bootstrap */\nhtml:not([data-bs-theme=dark]) {\n  --bs-border-color: #d4d4d8;\n  --item-background: #e4e4e7;\n}\n/* a switch that is off: a darker knob and border than in Bootstrap */\nhtml:not([data-bs-theme=dark]) .form-switch .form-check-input:not(:checked):not(:focus) {\n  border-color: #a1a1aa;\n  --bs-form-switch-bg: url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='3' fill='rgba%280, 0, 0, 0.55%29'/%3e%3c/svg%3e\");\n}\n[data-bs-theme=dark] .form-switch .form-check-input:not(:checked):not(:focus) {\n  border-color: #71717a;\n  --bs-form-switch-bg: url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='3' fill='rgba%28255, 255, 255, 0.6%29'/%3e%3c/svg%3e\");\n}\n/* navbar links (e.g. Share): darker than the 65% of Bootstrap */\n.navbar {\n  --bs-navbar-color: rgba(var(--bs-emphasis-color-rgb), .8);\n}\n[data-bs-theme=dark] {\n  --bs-body-bg: #18181b;\n  --bs-body-bg-rgb: 24, 24, 27;\n  --bs-secondary-bg: #27272a;\n  --bs-secondary-bg-rgb: 39, 39, 42;\n  --bs-tertiary-bg: #1f1f23;\n  --bs-tertiary-bg-rgb: 31, 31, 35;\n  --item-background: #2a2a2e;\n}\n:root {\n  accent-color: var(--bs-primary);\n  --item-border: 0;\n  --item-radius: .5rem;\n  --item-hover-scale: 100%;\n  --overlay-background: linear-gradient(transparent, rgba(0, 0, 0, .65));\n  --overlay-hover-background: linear-gradient(transparent, rgba(0, 0, 0, .85));\n  --overlay-text-shadow: 0 1px 2px rgba(0, 0, 0, .6);\n  --overlay-font-size: .875rem;\n  --overlay-button-background: rgba(0, 0, 0, .35);\n  --overlay-button-hover-background: rgba(0, 0, 0, .6);\n  --lightbox-title-background: transparent;\n  --lightbox-title-opacity: .9;\n  --lightbox-title-text-shadow: 0 1px 3px rgba(0, 0, 0, .8);\n  --popover-border: 1px solid var(--bs-border-color);\n  --popover-shadow: 0 1px 2px rgba(0, 0, 0, .12), 0 8px 24px rgba(0, 0, 0, .18);\n  --separator-color: var(--bs-border-color);\n  --transition-easing: cubic-bezier(.2, .8, .2, 1);\n}\n@media (prefers-reduced-motion: no-preference) {\n  :root {\n    --item-hover-image-scale: 104%;\n    --fade-in-duration: .3s;\n  }\n}"}])
  Gallery-InlineBlogStartsOpen                                          Makes inline blog (*.md files content) auto-open. (default: false)
  Gallery-TopBlogStartsOpen                                             Makes top blog (*.md files content) auto-open. (default: false)
  Gallery-AutoUpdate-enable                                             Enable auto polling for new photos and videos in the gallery. (default: false)
  Gallery-AutoUpdate-interval                                           Frequency of the auto polling in seconds. (default: 60)
  Media-Video-enabled                                                    (default: true)
  Media-Video-supportedFormatsWithTranscoding                           Video formats that are supported after transcoding (with the built-in ffmpeg support). (default: ["avi","mkv","mov","wmv","flv","mts","m2ts","mpg","3gp","m4v","mpeg","vob","divx","xvid","ts"])
  Media-Video-supportedFormats                                          Video formats that are supported also without transcoding. Browser supported formats: https://www.w3schools.com/html/html5_video.asp (default: ["mp4","webm","ogv","ogg"])
  Media-Video-transcoding-bitRate                                       Target bit rate of the output video will be scaled down to this. This should be less than the upload rate of your home server. (default: 5242880)
  Media-Video-transcoding-resolution                                    The height of the output video will be scaled down to this, while keeping the aspect ratio. (default: 720)
  Media-Video-transcoding-fps                                           Target frame per second (fps) of the output video will be scaled down to this. (default: 25)
  Media-Video-transcoding-format                                         (default: 'mp4')
  Media-Video-transcoding-mp4Codec                                       (default: 'libx264')
  Media-Video-transcoding-webmCodec                                      (default: 'libvpx')
  Media-Video-transcoding-crf                                           The range of the Constant Rate Factor (CRF) scale is 0–51, where 0 is lossless, 23 is the default, and 51 is worst quality possible. (default: 23)
  Media-Video-transcoding-preset                                        A preset is a collection of options that will provide a certain encoding speed to compression ratio. A slower preset will provide better compression (compression is quality per filesize). (default: 'medium')
  Media-Video-transcoding-customOutputOptions                           It will be sent to ffmpeg as it is, as custom output options. (default: [])
  Media-Video-transcoding-customInputOptions                            It will be sent to ffmpeg as it is, as custom input options. (default: [])
  Media-Photo-iconSize                                                  Icon size (used on the duplicates page). (default: 45)
  Media-Photo-thumbnailSizes                                            Size of the thumbnails and photo previews. The best matching size will be used (smaller for photo and video thumbnail, bigger for photo preview). More sizes give better quality, but use more storage and CPU to render. If size is 240, that shorter side of the thumbnail will be 240 pixels. (default: [320,540,1080,2160])
  Media-Photo-concurrentThumbnailGenerationsLimit                       By default the app uses the number of cpus -1 concurrent threads to generate thumbnails. Set this number higher than 0 to limit the number of concurrent threads. (default: 0)
  Media-Photo-supportedFormats                                          Photo formats that are supported. Browser needs to support these formats natively. Also sharp (libvips) package should be able to convert these formats. (default: ["gif","jpeg","jpg","jpe","png","webp","svg","avif","heic","dng","arw","tiff","jxl"])
  Media-Photo-useLanczos3                                               if true, 'lanczos3' will used to scale photos, otherwise faster but lower quality 'nearest'. (default: true)
  Media-Photo-quality                                                   Between 0-100. (default: 80)
  Media-Photo-smartSubsample                                            Use high quality chroma subsampling in webp. See: https://sharp.pixelplumbing.com/api-output#webp. (default: true)
  Media-Photo-sharpOptions                                              Add any sharp options here. They will be added to sharp constructor as raw params. See: https://sharp.pixelplumbing.com/api-constructor/. (default: {"test":444})
  Media-Photo-animateGif                                                Converts Gif to animated webp. (default: true)
  Media-LivePhoto-enabled                                               Pairs Apple Live Photo still images with their companion video clips using Content Identifier metadata. (default: true)
  Media-folder                                                          Images are loaded from this folder (read permission required) (default: 'demo/images')
  Media-tempFolder                                                      Thumbnails, converted photos, videos will be stored here (write permission required) (default: 'demo/tmp')
  MetaFile-markdown                                                     Reads *.md files in a directory and shows the next to the map. (default: true)
  MetaFile-pg2conf                                                      Reads *.pg2conf files (You can use it for custom sorting and saved search (albums)). (default: true)
  MetaFile-supportedFormats                                             The app will read and process these files. (default: ["pg2conf","md"])
  Album-enabled                                                          (default: true)
  Album-readAccessMinRole                                               Required minimum right to show the albums tab. (default: 'User')
  Album-writeAccessMinRole                                              Required minimum right to create and delete albums. Albums are visible to every user who can list them. (default: 'Admin')
  Search-enabled                                                        Enables searching. (default: true)
  Search-searchCacheTimeout                                             Search cache timeout. (default: 3600000)
  Search-AutoComplete-enabled                                           Show hints while typing search query. (default: true)
  Search-AutoComplete-ItemsPerCategory-maxItems                         Maximum number autocomplete items shown at once. If there is not enough items to reach this value, it takes up to double of the individual items. (default: 20)
  Search-AutoComplete-ItemsPerCategory-fileName                         Maximum number autocomplete items shown per photo category. (default: 2)
  Search-AutoComplete-ItemsPerCategory-directory                        Maximum number autocomplete items shown per directory category. (default: 2)
  Search-AutoComplete-ItemsPerCategory-caption                          Maximum number autocomplete items shown per caption category. (default: 3)
  Search-AutoComplete-ItemsPerCategory-position                         Maximum number autocomplete items shown per position category. (default: 3)
  Search-AutoComplete-ItemsPerCategory-keyword                          Maximum number autocomplete items shown per keyword category. (default: 5)
  Search-AutoComplete-cacheTimeout                                      Autocomplete cache timeout.  (default: 3600000)
  Search-maxMediaResult                                                 Maximum number of photos and videos that are listed in one search result. (default: 10000)
  Search-maxDirectoryResult                                             Maximum number of directories that are listed in one search result. (default: 200)
  Search-listDirectories                                                Search returns also with directories, not just media. (default: false)
  Search-listMetafiles                                                  Search also returns with metafiles from directories that contain a media file of the matched search result. (default: true)
  RandomPhoto-enabled                                                   Enables random link generation. (default: true)
  Extensions-enabled                                                     (default: true)
  Extensions-repositoryUrl                                              Repository url that points to a list of extensions in .md format. (default: 'https://raw.githubusercontent.com/bpatrik/pigallery2/master/extension/REPOSITORY.md')
  Extensions-folder                                                     Folder where the app stores all extensions. Individual extensions live in their own sub-folders. (default: 'extensions')
  Extensions-cleanUpUnusedTables                                        Automatically removes all tables from the DB that are not used anymore. (default: true)
  Upload-enabled                                                         (default: false)
  Upload-minimumRole                                                    Minimum user role to enable file upload. (default: 'Admin')
  Upload-enforcedDirectoryConfig                                        Only enable upload in folder where an ".uploader.pg2conf" is present in the folder. (default: false)
  Upload-maxFileSizeMB                                                  Larger files are not uploaded. A reverse proxy in front of the gallery has its own limit (e.g. client_max_body_size of nginx): set it at least this high. (default: 500)
  Upload-blockedExtensions                                              Files with these extensions cannot be uploaded, even if they are supported. *.pg2conf files control sorting, saved searches and upload permission of a folder, *.svg files can contain scripts. (default: ["pg2conf","svg"])
  Database-type                                                         SQLite is recommended. MySQL needs version 8.0 or newer, MariaDB 10.6 or newer. (default: 'sqlite')
  Database-dbFolder                                                     All file-based data will be stored here (sqlite database, job history data). (default: 'db')
  Database-sqlite-DBFileName                                            Sqlite will save the db with this filename. (default: 'sqlite.db')
  Database-sqlite-accentInsensitiveSearch                               Search and autocomplete ignore the accents and the case of every letter (e.g. "padme" finds "Padmé"), like on MySQL. Without it SQLite ignores only the case of the English letters. Warning: it slows down the database significantly, text searches become several times slower. (default: false)
  Database-mysql-host                                                    (default: 'localhost')
  MYSQL_HOST                                                             same as Database-mysql-host
  Database-mysql-port                                                    (default: 3306)
  MYSQL_PORT                                                             same as Database-mysql-port
  Database-mysql-database                                                (default: 'pigallery2')
  MYSQL_DATABASE                                                         same as Database-mysql-database
  Database-mysql-username                                                (default: '')
  MYSQL_USERNAME                                                         same as Database-mysql-username
  Database-mysql-password                                                (default: '')
  MYSQL_PASSWORD                                                         same as Database-mysql-password
  Indexing-cachedFolderTimeout                                          If there was no indexing in this time, it reindexes. (skipped if indexes are in DB and sensitivity is low). (default: 3600000)
  Indexing-reIndexingSensitivity                                        Set the reindexing sensitivity. High value check the folders for change more often.  Setting to never only indexes if never indexed or explicit running the Indexing Job. (default: 'low')
  Indexing-excludeFolderList                                            Folders to skip. A name (e.g.: temp*) matches folders anywhere, supports * and ? and is case-sensitive. 'a/b' is relative to the images folder, '/a/b' is an absolute path. (default: [".Trash-1000",".dtrash","$RECYCLE.BIN"])
  Indexing-excludeFileList                                              Skip folders that contain a file with any of these names. (default: [])
  Indexing-excludeFilenameList                                          Photos and videos to skip by file name. Supports * and ?, case-sensitive. E.g.: ._* or *.rm (default: [])
  AlbumCover-SearchQuery                                                Filters the sub-folders with this search query. If filter results no photo, the app will search again without the filter. (default: {"type":100,"value":""})
  AlbumCover-Sorting                                                    If multiple cover is available sorts them by these methods and selects the first one. Using random sorting does not allow to use any other sorting method. (default: [{"method":30,"ascending":false},{"method":20,"ascending":false}])
  Duplicates-listingLimit                                               Maximum number of duplicates to list. (default: 1000)
  Messaging-Email-emailFrom                                             Some services do not allow sending from random e-mail addresses. Set this accordingly. (default: 'noreply@pigallery2.com')
  Messaging-Email-smtp-host                                             SMTP host server (default: '')
  Messaging-Email-smtp-port                                             SMTP server's port (default: 587)
  Messaging-Email-smtp-secure                                           Is the connection secure. See https://nodemailer.com/smtp/#tls-options for more details (default: false)
  Messaging-Email-smtp-requireTLS                                       if this is true and secure is false then Nodemailer (used library in the background) tries to use STARTTLS. See https://nodemailer.com/smtp/#tls-options for more details (default: true)
  Messaging-Email-smtp-user                                             User to connect to the SMTP server. (default: '')
  Messaging-Email-smtp-password                                         Password to connect to the SMTP server. (default: '')
  Jobs-maxSavedProgress                                                 Job history size. (default: 20)
  Jobs-mediaProcessingBatchSize                                         Jobs load this many photos or videos from the DB for processing at once. (default: 1000)
  Jobs-scheduled                                                         (default: [{"name":"Indexing","jobName":"Indexing","config":{"indexChangesOnly":true},"allowParallelRun":false,"trigger":{"type":1,"periodicity":7,"atTime":0}},{"name":"Album Cover Filling","jobName":"Album Cover Filling","config":{},"allowParallelRun":false,"trigger":{"type":4,"periodicity":7,"atTime":0,"afterScheduleName":"Indexing"}},{"name":"Photo Converting","jobName":"Photo Converting","config":{"sizes":[320],"maxVideoSize":800,"indexedOnly":true},"allowParallelRun":false,"trigger":{"type":4,"periodicity":7,"atTime":0,"afterScheduleName":"Album Cover Filling"}},{"name":"Video Converting","jobName":"Video Converting","config":{"indexedOnly":true},"allowParallelRun":false,"trigger":{"type":4,"periodicity":7,"atTime":0,"afterScheduleName":"Photo Converting"}},{"name":"Temp Folder Cleaning","jobName":"Temp Folder Cleaning","config":{"indexedOnly":true},"allowParallelRun":false,"trigger":{"type":4,"periodicity":7,"atTime":0,"afterScheduleName":"Video Converting"}}])
```

 ### `config.json` sample:

```json
{
    "Server": {
        "applicationTitle": "PiGallery 2",
        "//[publicUrl]": "If you access the page from local network it's good to know the public url for links.",
        "publicUrl": "",
        "//[urlBase]": "If you access the gallery under a sub url (like: https://mydomain.com/myGallery), set it here. If it is not working you might miss the '/' from the beginning of the url.",
        "urlBase": "",
        "//[apiPath]": "PiGallery api path.",
        "apiPath": "/pgapi",
        "//[customHTMLHead]": "Injects the content of this between the <head></head> HTML tags of the app. (You can use it to add analytics or custom code to the app).",
        "customHTMLHead": "",
        "//[svgIcon]": "Sets the icon of the app. Rendered icons are cached in the tmp folder.",
        "svgIcon": {
            "//[viewBox]": "SVG path viewBox. See: https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox",
            "viewBox": "0 0 512 512",
            "//[items]": "Content elements (paths, circles, rects) of the SVG icon. Icons used on the map: fontawesome.com/icons.",
            "items": "<path d=\"m185.92 0.042372c-3.1045 0.19567-6.2676 1.0899-9.1546 3.163-16.085-8.0588-25.565 1.6894-23.504 14.76-5.3047 4.0078-10.768 7.8463-6.3153 20.688-4.8283 4.5113-5.2702 11.17-1.2227 20.894-4.5731 7.1343-3.0927 13.944 1.4676 20.445-5.0506 10.26 3.7514 20.507 6.2389 23.943-0.99909 6.6761-0.49742 13.458 11.016 21.392-1.2207 10.005 5.7492 14.415 12.419 19.045 12.567 8.1824 17.213 7.2406 27.088 10.328l-0.13366-1.1862c-15.833 3e-3 -31.017 6.2997-42.211 17.506l-24.715 24.736c-11.194 11.206-26.378 17.503-42.211 17.506h-34.984c-32.972 3.6e-4 -59.702 26.751-59.701 59.749v179.24c3.6312e-4 32.997 26.729 59.746 59.701 59.747h358.21c32.972-3.6e-4 59.7-26.75 59.701-59.747v-179.24c-0.0162-23.02-13.245-43.983-34.008-53.889 3.0728-1.7781 5.0617-4.3071 6.7327-7.0379 4.1124-1.032 17.438-3.2179 20.159-14.327 7.7661-2.0112 13.273-6.2767 14.255-14.719 9.3465-4.8456 13.285-10.23 12.484-16.792 11.694-7.0704 9.9759-13.526 8.4511-19.912 9.9742-8.687 8.874-22.288-8.6236-26.461-3.1292-12.25-18.501-15.32-20.733-16.133-1.3931-4.0275-3.7026-7.9496-14.353-10.399-4.4451-8.3291-12.211-9.9464-20.904-9.9225-6.4476-10.379-14.548-6.8393-22.216-7.2124-9.6958-7.4917-13.951-3.6525-20.032-3.5572-11.02-6.8739-16.687-2.7782-24.497 0.86675l-6.6602-2.5355c-21.868 3.9146-38.57 22.031-45.765 31.84 0.78895-12.143-0.36806-36.764-14.606-53.831l-6.7327-2.3414c-3.6422-7.8167-5.3526-14.6-18.209-16.423-4.7287-3.9225-5.388-9.6636-17.627-10.162-3.9701-2.9861-7.0841-7.4205-11.972-9.091-2.5588-0.82206-5.6927-0.97346-9.6817 0.32356-6.6078-5.7069-13.63-9.3648-22.385-5.8437-9.7319-4.9749-14.082-3.5883-17.674-1.2668-1.3952-0.50821-7.2885-3.6439-14.018-4.1239-1.0094-0.071996-2.0376-0.084841-3.0724-0.019609zm1.017 13.578c10.104 0.93027 18.591 7.2129 24.705 11.86 3.989-1.297 1.8817-5.4748-0.67601-9.9264 7.4731 3.9321 13.922 8.2611 19.542 13.058 4.4921-1.7738-6e-3 -6.9333-1.6283-10.934 11.32 6.6532 15.299 11.732 19.277 16.811 4.96-2.1534 2.5609-6.4373 1.1326-10.368 7.9224 6.6257 11.087 12.731 14.482 18.808 2.4625-1.6331 5.6853-2.3301 4.5577-8.9008 5.1605 6.0597 8.5191 12.233 10.344 18.398 4.8979-1.076 4.6167-5.1376 5.7471-8.2459 4.8158 7.9142 7.0028 15.201 10.195 22.743 1.3502-0.38818 3.143-2.596 5.5002-6.3575 10.495 21.313 19.172 68.475-19.542 71.864-19.845-33.079-47.35-62.019-80.099-88.028 39.018 41.712 59.701 71.578 68.828 93.932-5.6123 8.2892-13.186 12.888-21.423 15.182h-31.496c-9.0855-1.8937-17.047-4.8048-21.968-6.9301 3.5034-0.26396 6.761-1.0578 8.553-3.265-2.8932-4.1339-16.942-6.6095-24.423-15.054 3.8384 0.62815 5.771 0.45179 8.3395-1.4727-7.7461-5.9015-16.277-11.759-20.149-18.339 3.0088 1.096 5.5764 2.7998 10.448 1.4943-6.3427-7.0404-13.489-13.382-17.696-22.065 4.1118 1.3877 8.4445 3.0751 10.271 1.9806-5.5926-6.9871-9.844-14.035-12.948-21.216 5.3821 2.7304 8.0206 3.0315 9.7326 2.5551-3.457-7.4192-8.6517-14.592-9.4172-22.461 3.6436 2.9772 7.3478 4.8776 10.904 3.8631-0.36036-4.7513-7.3377-10.044-8.4022-21.322 4.3234 2.0148 8.7693 4.2946 10.093 3.6768 0.9645-8.9987-0.93024-14.97-2.5963-20.967 9.547 3.3675 23.877 8.6978 23.48 7.6733zm202.89 68.954c-1.1657 3.2054-4.0535 6.0044-0.89552 10.015 5.3574-3.5486 11.898-6.1175 19.744-7.4399-5.0841 4.3081-3.1624 6.8795-2.228 9.7499 6.5043-2.4708 12.815-5.0123 23.175-5.0887-3.6187 2.0919-8.2066 3.8292-5.7902 8.6694 6.3098-1.3316 12.62-2.6636 25.565-0.47848-3.8128 2.0212-10.67 3.0443-8.2709 7.3281 7.289-0.095 15.142 0.67658 23.357 2.5689-4.9157 1.7295-9.1161 3.6077-6.8934 7.1673 7.6683 0.37321 18.204 1.0216 26.541 6.8085l-7.9768 3.8043c-0.96209 0.52956 13.473 5.5674 22.914 9.2263-5.2605 3.5839-10.415 6.8757-15.456 14.39 0.61731 1.3249 5.4871 2.4391 10.093 3.6768-8.059 7.9545-16.768 7.4235-20.131 10.928 2.0376 3.1622 6.0354 3.9567 10.836 4.0553-5.7375 5.5002-14.227 7.6885-21.64 11.148 1.0057 1.4663 3.2192 2.9338 9.0958 4.3043-6.9901 3.5039-14.773 6.1675-23.545 7.9223 0.73194 1.9166 5.0978 3.5087 9.1389 5.0907-8.7991 3.945-18.346 4.207-27.726 5.5201 2.9287 4.0367 5.9538 4.4791 8.9626 5.575-7.1926 2.5501-17.455 1.4514-27.215 1.0864 0.46776 2.1663 1.3155 3.4454 2.7961 4.6612h-13.75c-5.1274-1.4192-9.4503-2.9189-11.788-2.2747-0.0214 0.78201 0.12538 1.5366 0.37044 2.2747h-6.1841c-2.2143-0.16717-4.4175-0.45785-6.5995-0.87068-17.23-8.2945-37.615-23.515-35.198-47.897 21.35-11.254 56.342-20.728 113.06-27.679-41.792-1.1427-81.452 3.3317-117.9 15.905-27.674-27.57 9.2662-58.115 30.995-67.691-0.70716 4.3624-0.65582 7.2407 0.12836 8.4067 7.2901-3.7246 13.646-7.8991 22.418-10.864zm-186.04 100.82h69.97c7.9167 2e-3 15.508 3.1505 21.105 8.7538l24.717 24.736c16.798 16.816 39.584 26.262 63.343 26.259h34.984c16.486 1.9e-4 29.85 13.375 29.85 29.873v179.24c-1.9e-4 16.499-13.365 29.873-29.85 29.873h-358.21c-16.486-1.8e-4 -29.85-13.375-29.85-29.873v-179.24c1.88e-4 -16.499 13.365-29.873 29.85-29.873h34.984c23.739-0.0128 46.501-9.4579 63.285-26.259l24.775-24.736c5.582-5.5884 13.149-8.736 21.045-8.7538zm35.016 59.749c-57.625 0.10848-104.28 46.889-104.28 104.56 0 57.669 46.656 104.45 104.28 104.56 57.625-0.10848 104.28-46.889 104.28-104.56 0-57.669-46.656-104.45-104.28-104.56zm-164.18 29.873c-8.2429 9e-5 -14.925 6.6874-14.925 14.937 0.03875 8.2218 6.7096 14.866 14.925 14.866s14.886-6.6446 14.925-14.866c-9.1e-5 -8.2493-6.6823-14.937-14.925-14.937zm164.18 0c41.206 0.0135 74.603 33.447 74.603 74.684 0 41.238-33.397 74.671-74.603 74.684-41.206-0.0135-74.603-33.447-74.603-74.684 0-41.238 33.397-74.671 74.603-74.684z\"/>"
        },
        "//[reloadClientOnServerUpdate]": "If set the UI will auto reload when client related config changed or the app was restarted (except when the UI shows the settings page).",
        "reloadClientOnServerUpdate": true,
        "//[hideSponsorLinks]": "Hides the links that ask for supporting the development of PiGallery2 (on the about page and in the release notes).",
        "hideSponsorLinks": false,
        "sessionSecret": [],
        "//[sessionTimeout]": "Users kept logged in for this long time.",
        "sessionTimeout": 604800000,
        "//[trustProxy]": "Which reverse proxies to trust for the client IP (X-Forwarded-For header), e.g. to log the real IP of failed logins for fail2ban. Behind a proxy on a private network (Docker, nginx, Nginx Proxy Manager) use \"uniquelocal\". \"true\" trusts every client, so anyone can fake their IP. For all valid values see: https://expressjs.com/en/guide/behind-proxies.html",
        "trustProxy": "false",
        "//[port]": "Port number. Port 80 is usually what you need.",
        "port": 80,
        "//[host]": "Server will accept connections from this IPv6 or IPv4 address.",
        "host": "0.0.0.0",
        "Log": {
            "//[level]": "Logging level.",
            "level": "info",
            "//[sqlLevel]": "Logging level for SQL queries.",
            "sqlLevel": "error",
            "//[file]": "If set, the app also writes its log to this file (absolute or relative to the app's folder), e.g. for Fail2Ban. Lines have an ISO timestamp and no colours. Above 10 MB the file is renamed to .1 and a new one is started. Leave it empty to only log to the console.",
            "file": "",
            "//[logServerTiming]": "If enabled, the app adds \"Server-Timing\" http header to the response.",
            "logServerTiming": false
        }
    },
    "Users": {
        "//[authenticationRequired]": "Enables user management with login to password protect the gallery.",
        "authenticationRequired": true,
        "//[unAuthenticatedUserRole]": "Default user right when password protection is disabled.",
        "unAuthenticatedUserRole": "Admin",
        "//[oidc]": "Setup SSO with external authentication apps like Authentik or Authelia",
        "oidc": {
            "enabled": false,
            "//[displayName]": "Shown on the login button (client-visible).",
            "displayName": "",
            "//[issuerUrl]": "OIDC provider Issuer URL",
            "issuerUrl": "",
            "clientId": "",
            "clientSecret": "",
            "//[redirectUri]": "Full callback URL registered at the provider (e.g.: https://example.com/pgapi/auth/oidc/callback)",
            "redirectUri": "",
            "scopes": [
                "openid",
                "profile",
                "email"
            ],
            "//[usernameClaim]": "JWT claim to use for matching user name. Defaults to preferred_username; fallbacks to email if empty.",
            "usernameClaim": "preferred_username",
            "emailClaim": "email",
            "//[allowedDomains]": "If set, only identities with emails in these domains will be accepted.",
            "allowedDomains": [],
            "//[autoCreateUser]": "If enabled, unknown users will be created on first login. If disabled, only existing app users can log in.",
            "autoCreateUser": false,
            "//[autoCreateUserRole]": "Role of the users that are created on their first OIDC login.",
            "autoCreateUserRole": "Guest",
            "//[strictSecurity]": "Enable if not everyone at your OIDC provider is trusted. Users get linked to their provider account on first login and later only that account can log in as them. Only users up to \"Max role for linking\" can be linked. The email fallback requires a verified, full email. Unlink users in the user list, e.g. after reinstalling the provider.",
            "strictSecurity": false,
            "//[strictLinkMaxRole]": "Highest role an existing, not yet linked app user can have to get linked on the first OIDC login. To link an admin: set this to Admin, log in with OIDC once, then set it back.",
            "strictLinkMaxRole": "User"
        },
        "//[enforcedUsers]": "Creates these users in the DB during startup if they do not exist. If a user with this name exist, it won't be overwritten, even if the role is different.",
        "enforcedUsers": [],
        "//[allowQuery]": "Setting a non empty search query here will make the app to only SHOW photos and videos that match the query. You can override this at every user separately.",
        "allowQuery": {
            "type": 100,
            "value": ""
        },
        "//[blockQuery]": "Setting a non empty search query here will make the app to HIDE photos and videos that match the query. You can override this at every user separately.",
        "blockQuery": {
            "type": 100,
            "value": ""
        },
        "//[allowDirectoryList]": "If not empty, the app only SHOWS directories (and the photos and videos in them) that match any of these directory searches. Parent directories of an allowed directory are still navigable, but their content is hidden. You can override this at every user separately.",
        "allowDirectoryList": [],
        "//[blockDirectoryList]": "The app HIDES directories (and the photos and videos in them) that match any of these directory searches. Use a glob match (e.g.: /photos/private/*) to block a directory with all of its subdirectories. You can override this at every user separately.",
        "blockDirectoryList": [],
        "//[suppressDefUserWarn]": "if true, the app won't show a warning for using the default user.",
        "suppressDefUserWarn": false
    },
    "Gallery": {
        "//[enableCache]": "Caches directory contents and search results for better performance.",
        "enableCache": true,
        "//[enableDirectorySortingByDate]": "If enabled, directories will be sorted by date, like photos, otherwise by name. Directory date is the last modification time of that directory not the creation date of the oldest photo.",
        "enableDirectorySortingByDate": false,
        "//[ignoreTimestampOffset]": "If enabled, timestamp offsets are ignored, meaning that the local times of pictures are used for searching, sorting and grouping. If disabled, global time is used and pictures with no timestamp are assumed to be in UTC (offset +00:00).",
        "ignoreTimestampOffset": true,
        "//[enableOnScrollThumbnailPrioritising]": "Those thumbnails will be rendered first that are in view.",
        "enableOnScrollThumbnailPrioritising": true,
        "NavBar": {
            "//[enableDownloadZip]": "Enable zipped download of the listed directory or search results.",
            "enableDownloadZip": true,
            "//[enableDirectoryFlattening]": "Adds a button to flatten the file structure, by listing the content of all subdirectories. (Won't work if the gallery has multiple folders with the same path.)",
            "enableDirectoryFlattening": false,
            "//[defaultGidSize]": "Default grid size that is used to render photos and videos.",
            "defaultGidSize": "medium",
            "//[showItemCount]": "Shows the number photos and videos on the navigation bar.",
            "showItemCount": true,
            "//[links]": "Visible links in the top menu.",
            "links": [
                {
                    "type": "gallery"
                },
                {
                    "type": "albums"
                }
            ],
            "//[NavbarShowDelay]": "Ratio of the page height, you need to scroll to show the navigation bar.",
            "NavbarShowDelay": 0.3,
            "//[NavbarHideDelay]": "Ratio of the page height, you need to scroll to hide the navigation bar.",
            "NavbarHideDelay": 0.15,
            "//[showScrollUpButton]": "Set when the floating scroll-up button should be visible.",
            "showScrollUpButton": "mobileOnly",
            "//[showScrollLabel]": "Set when the label (e.g.: month and year) of the first visible photo should be shown next to the scrollbar while scrolling. Date: only if the photos are ordered by date. Always: for every order except random.",
            "showScrollLabel": "always",
            "SortingGrouping": {
                "//[defaultPhotoSortingMethod]": "Default sorting method for photo and video in a directory results.",
                "defaultPhotoSortingMethod": {
                    "method": "Date",
                    "ascending": true
                },
                "//[defaultSearchSortingMethod]": "Default sorting method for photo and video in a search results.",
                "defaultSearchSortingMethod": {
                    "method": "Date",
                    "ascending": false
                },
                "//[defaultPhotoGroupingMethod]": "Default grouping method for photo and video in a directory results.",
                "defaultPhotoGroupingMethod": {
                    "method": "Date",
                    "ascending": true
                },
                "//[defaultSearchGroupingMethod]": "Default grouping method for photo and video in a search results.",
                "defaultSearchGroupingMethod": {
                    "method": "Date",
                    "ascending": false
                }
            }
        },
        "//[captionFirstNaming]": "Show the caption (IPTC 120) tags from the EXIF data instead of the filenames.",
        "captionFirstNaming": false,
        "//[Lightbox]": "Photo and video preview window.",
        "Lightbox": {
            "//[slideshowSpeed]": "Default time interval for displaying a photo in the slide show.",
            "slideshowSpeed": 5,
            "//[captionAlwaysOn]": "If enabled, lightbox will always show caption by default, not only on hover.",
            "captionAlwaysOn": false,
            "//[loopVideos]": "If enabled, lightbox will loop videos by default.",
            "loopVideos": false,
            "//[loopSlideshow]": "If enabled, the lightbox starts over from the first photo after the last one, and going back from the first photo jumps to the last one.",
            "loopSlideshow": true,
            "//[loadFullImageOnZoom]": "Enables loading the full resolution image on zoom in the lightbox (preview).",
            "loadFullImageOnZoom": true,
            "//[loadFullImageIfPreviewTooSmall]": "When enabled, the lightbox will load the full resolution image if all available preview thumbnails are too small for the current view.",
            "loadFullImageIfPreviewTooSmall": true,
            "//[Titles]": "Set these to customize the text (caption, location, etc.) in the lightbox that are always visible over the photo (not in the info panel).",
            "Titles": {
                "topLeftTitle": [
                    6
                ],
                "topLeftSubtitle": [
                    5
                ],
                "bottomLeftTitle": [
                    10,
                    9
                ],
                "bottomLeftSubtitle": [
                    7
                ]
            }
        },
        "//[Themes]": "Pigallery2 uses Bootstrap 5.3 (https://getbootstrap.com/docs/5.3) for design (css, layout). In dark mode it sets 'data-bs-theme=\"dark\"' to the <html> to take advantage bootstrap's color modes. For theming, read more at: https://getbootstrap.com/docs/5.3/customize/color-modes/",
        "Themes": {
            "//[enabled]": "Enable themes and color modes.",
            "enabled": true,
            "//[defaultMode]": "Sets the default theme mode that is used for the application.",
            "defaultMode": "auto",
            "//[selectedTheme]": "Selected theme to use on the site.",
            "selectedTheme": "modern",
            "//[availableThemes]": "Adds these CSS settings as it is to the end of the body tag of the page.",
            "availableThemes": [
                {
                    "//[name]": "Name of the theme",
                    "name": "classic",
                    "//[theme]": "Adds these css settings as it is to the end of the body tag of the page.",
                    "theme": ":root nav.navbar {\n--bs-navbar-color: rgba(255, 255, 255, 0.55);\n--bs-navbar-hover-color: rgba(255, 255, 255, 0.75);\n--bs-navbar-disabled-color: rgba(255, 255, 255, 0.25);\n--bs-navbar-active-color: #fff;\n--bs-navbar-brand-color: #fff;\n--bs-navbar-brand-hover-color: #fff;\n--bs-bg-opacity: 1;\nbackground-color: rgba(var(--bs-dark-rgb), var(--bs-bg-opacity)) !important;\n}"
                },
                {
                    "//[name]": "Name of the theme",
                    "name": "modern",
                    "//[theme]": "Adds these css settings as it is to the end of the body tag of the page.",
                    "theme": "/* light: a white page; darker borders and loading tiles than in Bootstrap */\nhtml:not([data-bs-theme=dark]) {\n  --bs-border-color: #d4d4d8;\n  --item-background: #e4e4e7;\n}\n/* a switch that is off: a darker knob and border than in Bootstrap */\nhtml:not([data-bs-theme=dark]) .form-switch .form-check-input:not(:checked):not(:focus) {\n  border-color: #a1a1aa;\n  --bs-form-switch-bg: url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='3' fill='rgba%280, 0, 0, 0.55%29'/%3e%3c/svg%3e\");\n}\n[data-bs-theme=dark] .form-switch .form-check-input:not(:checked):not(:focus) {\n  border-color: #71717a;\n  --bs-form-switch-bg: url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='3' fill='rgba%28255, 255, 255, 0.6%29'/%3e%3c/svg%3e\");\n}\n/* navbar links (e.g. Share): darker than the 65% of Bootstrap */\n.navbar {\n  --bs-navbar-color: rgba(var(--bs-emphasis-color-rgb), .8);\n}\n[data-bs-theme=dark] {\n  --bs-body-bg: #18181b;\n  --bs-body-bg-rgb: 24, 24, 27;\n  --bs-secondary-bg: #27272a;\n  --bs-secondary-bg-rgb: 39, 39, 42;\n  --bs-tertiary-bg: #1f1f23;\n  --bs-tertiary-bg-rgb: 31, 31, 35;\n  --item-background: #2a2a2e;\n}\n:root {\n  accent-color: var(--bs-primary);\n  --item-border: 0;\n  --item-radius: .5rem;\n  --item-hover-scale: 100%;\n  --overlay-background: linear-gradient(transparent, rgba(0, 0, 0, .65));\n  --overlay-hover-background: linear-gradient(transparent, rgba(0, 0, 0, .85));\n  --overlay-text-shadow: 0 1px 2px rgba(0, 0, 0, .6);\n  --overlay-font-size: .875rem;\n  --overlay-button-background: rgba(0, 0, 0, .35);\n  --overlay-button-hover-background: rgba(0, 0, 0, .6);\n  --lightbox-title-background: transparent;\n  --lightbox-title-opacity: .9;\n  --lightbox-title-text-shadow: 0 1px 3px rgba(0, 0, 0, .8);\n  --popover-border: 1px solid var(--bs-border-color);\n  --popover-shadow: 0 1px 2px rgba(0, 0, 0, .12), 0 8px 24px rgba(0, 0, 0, .18);\n  --separator-color: var(--bs-border-color);\n  --transition-easing: cubic-bezier(.2, .8, .2, 1);\n}\n@media (prefers-reduced-motion: no-preference) {\n  :root {\n    --item-hover-image-scale: 104%;\n    --fade-in-duration: .3s;\n  }\n}"
                }
            ]
        },
        "//[InlineBlogStartsOpen]": "Makes inline blog (*.md files content) auto-open.",
        "InlineBlogStartsOpen": false,
        "//[TopBlogStartsOpen]": "Makes top blog (*.md files content) auto-open.",
        "TopBlogStartsOpen": false,
        "//[AutoUpdate]": "makes the gallery poll the backend for new photos in the given directory or search",
        "AutoUpdate": {
            "//[enable]": "Enable auto polling for new photos and videos in the gallery.",
            "enable": false,
            "//[interval]": "Frequency of the auto polling in seconds.",
            "interval": 60
        }
    },
    "Media": {
        "//[Video]": "Video support uses ffmpeg. ffmpeg and ffprobe binaries need to be available in the PATH or the @ffmpeg-installer/ffmpeg and @ffprobe-installer/ffprobe optional node packages need to be installed.",
        "Video": {
            "enabled": true,
            "//[supportedFormatsWithTranscoding]": "Video formats that are supported after transcoding (with the built-in ffmpeg support).",
            "supportedFormatsWithTranscoding": [
                "avi",
                "mkv",
                "mov",
                "wmv",
                "flv",
                "mts",
                "m2ts",
                "mpg",
                "3gp",
                "m4v",
                "mpeg",
                "vob",
                "divx",
                "xvid",
                "ts"
            ],
            "//[supportedFormats]": "Video formats that are supported also without transcoding. Browser supported formats: https://www.w3schools.com/html/html5_video.asp",
            "supportedFormats": [
                "mp4",
                "webm",
                "ogv",
                "ogg"
            ],
            "//[transcoding]": "To ensure smooth video playback, video transcoding is recommended to a lower bit rate than the server's upload rate.   The transcoded videos will be saved to the thumbnail folder.  You can trigger the transcoding manually, but you can also create an automatic encoding job in advanced settings mode.",
            "transcoding": {
                "//[bitRate]": "Target bit rate of the output video will be scaled down to this. This should be less than the upload rate of your home server.",
                "bitRate": 5242880,
                "//[resolution]": "The height of the output video will be scaled down to this, while keeping the aspect ratio.",
                "resolution": 720,
                "//[fps]": "Target frame per second (fps) of the output video will be scaled down to this.",
                "fps": 25,
                "format": "mp4",
                "mp4Codec": "libx264",
                "webmCodec": "libvpx",
                "//[crf]": "The range of the Constant Rate Factor (CRF) scale is 0–51, where 0 is lossless, 23 is the default, and 51 is worst quality possible.",
                "crf": 23,
                "//[preset]": "A preset is a collection of options that will provide a certain encoding speed to compression ratio. A slower preset will provide better compression (compression is quality per filesize).",
                "preset": "medium",
                "//[customOutputOptions]": "It will be sent to ffmpeg as it is, as custom output options.",
                "customOutputOptions": [],
                "//[customInputOptions]": "It will be sent to ffmpeg as it is, as custom input options.",
                "customInputOptions": []
            }
        },
        "Photo": {
            "//[iconSize]": "Icon size (used on the duplicates page).",
            "iconSize": 45,
            "//[thumbnailSizes]": "Size of the thumbnails and photo previews. The best matching size will be used (smaller for photo and video thumbnail, bigger for photo preview). More sizes give better quality, but use more storage and CPU to render. If size is 240, that shorter side of the thumbnail will be 240 pixels.",
            "thumbnailSizes": [
                320,
                540,
                1080,
                2160
            ],
            "//[concurrentThumbnailGenerationsLimit]": "By default the app uses the number of cpus -1 concurrent threads to generate thumbnails. Set this number higher than 0 to limit the number of concurrent threads.",
            "concurrentThumbnailGenerationsLimit": 0,
            "//[supportedFormats]": "Photo formats that are supported. Browser needs to support these formats natively. Also sharp (libvips) package should be able to convert these formats.",
            "supportedFormats": [
                "gif",
                "jpeg",
                "jpg",
                "jpe",
                "png",
                "webp",
                "svg",
                "avif",
                "heic",
                "dng",
                "arw",
                "tiff",
                "jxl"
            ],
            "//[useLanczos3]": "if true, 'lanczos3' will used to scale photos, otherwise faster but lower quality 'nearest'.",
            "useLanczos3": true,
            "//[quality]": "Between 0-100.",
            "quality": 80,
            "//[smartSubsample]": "Use high quality chroma subsampling in webp. See: https://sharp.pixelplumbing.com/api-output#webp.",
            "smartSubsample": true,
            "//[sharpOptions]": "Add any sharp options here. They will be added to sharp constructor as raw params. See: https://sharp.pixelplumbing.com/api-constructor/.",
            "sharpOptions": {
                "test": 444
            },
            "//[animateGif]": "Converts Gif to animated webp.",
            "animateGif": true
        },
        "LivePhoto": {
            "//[enabled]": "Pairs Apple Live Photo still images with their companion video clips using Content Identifier metadata.",
            "enabled": true
        },
        "//[folder]": "Images are loaded from this folder (read permission required)",
        "folder": "demo/images",
        "//[tempFolder]": "Thumbnails, converted photos, videos will be stored here (write permission required)",
        "tempFolder": "demo/tmp"
    },
    "MetaFile": {
        "//[markdown]": "Reads *.md files in a directory and shows the next to the map.",
        "markdown": true,
        "//[pg2conf]": "Reads *.pg2conf files (You can use it for custom sorting and saved search (albums)).",
        "pg2conf": true,
        "//[supportedFormats]": "The app will read and process these files.",
        "supportedFormats": [
            "pg2conf",
            "md"
        ]
    },
    "Album": {
        "enabled": true,
        "//[readAccessMinRole]": "Required minimum right to show the albums tab.",
        "readAccessMinRole": "User",
        "//[writeAccessMinRole]": "Required minimum right to create and delete albums. Albums are visible to every user who can list them.",
        "writeAccessMinRole": "Admin"
    },
    "Search": {
        "//[enabled]": "Enables searching.",
        "enabled": true,
        "//[searchCacheTimeout]": "Search cache timeout.",
        "searchCacheTimeout": 3600000,
        "AutoComplete": {
            "//[enabled]": "Show hints while typing search query.",
            "enabled": true,
            "//[ItemsPerCategory]": "Maximum number autocomplete items shown per category.",
            "ItemsPerCategory": {
                "//[maxItems]": "Maximum number autocomplete items shown at once. If there is not enough items to reach this value, it takes up to double of the individual items.",
                "maxItems": 20,
                "//[fileName]": "Maximum number autocomplete items shown per photo category.",
                "fileName": 2,
                "//[directory]": "Maximum number autocomplete items shown per directory category.",
                "directory": 2,
                "//[caption]": "Maximum number autocomplete items shown per caption category.",
                "caption": 3,
                "//[position]": "Maximum number autocomplete items shown per position category.",
                "position": 3,
                "//[keyword]": "Maximum number autocomplete items shown per keyword category.",
                "keyword": 5
            },
            "//[cacheTimeout]": "Autocomplete cache timeout. ",
            "cacheTimeout": 3600000
        },
        "//[maxMediaResult]": "Maximum number of photos and videos that are listed in one search result.",
        "maxMediaResult": 10000,
        "//[maxDirectoryResult]": "Maximum number of directories that are listed in one search result.",
        "maxDirectoryResult": 200,
        "//[listDirectories]": "Search returns also with directories, not just media.",
        "listDirectories": false,
        "//[listMetafiles]": "Search also returns with metafiles from directories that contain a media file of the matched search result.",
        "listMetafiles": true
    },
    "//[RandomPhoto]": "This feature enables you to generate 'random photo' urls. That URL returns a photo random selected from your gallery. You can use the url with 3rd party application like random changing desktop background. Note: With the current implementation, random link also requires login.",
    "RandomPhoto": {
        "//[enabled]": "Enables random link generation.",
        "enabled": true
    },
    "Extensions": {
        "enabled": true,
        "//[repositoryUrl]": "Repository url that points to a list of extensions in .md format.",
        "repositoryUrl": "https://raw.githubusercontent.com/bpatrik/pigallery2/master/extension/REPOSITORY.md",
        "//[folder]": "Folder where the app stores all extensions. Individual extensions live in their own sub-folders.",
        "folder": "extensions",
        "extensions": {},
        "//[cleanUpUnusedTables]": "Automatically removes all tables from the DB that are not used anymore.",
        "cleanUpUnusedTables": true
    },
    "Upload": {
        "enabled": false,
        "//[minimumRole]": "Minimum user role to enable file upload.",
        "minimumRole": "Admin",
        "//[enforcedDirectoryConfig]": "Only enable upload in folder where an \".uploader.pg2conf\" is present in the folder.",
        "enforcedDirectoryConfig": false,
        "//[maxFileSizeMB]": "Larger files are not uploaded. A reverse proxy in front of the gallery has its own limit (e.g. client_max_body_size of nginx): set it at least this high.",
        "maxFileSizeMB": 500,
        "//[blockedExtensions]": "Files with these extensions cannot be uploaded, even if they are supported. *.pg2conf files control sorting, saved searches and upload permission of a folder, *.svg files can contain scripts.",
        "blockedExtensions": [
            "pg2conf",
            "svg"
        ]
    },
    "Database": {
        "//[type]": "SQLite is recommended. MySQL needs version 8.0 or newer, MariaDB 10.6 or newer.",
        "type": "sqlite",
        "//[dbFolder]": "All file-based data will be stored here (sqlite database, job history data).",
        "dbFolder": "db",
        "sqlite": {
            "//[DBFileName]": "Sqlite will save the db with this filename.",
            "DBFileName": "sqlite.db",
            "//[accentInsensitiveSearch]": "Search and autocomplete ignore the accents and the case of every letter (e.g. \"padme\" finds \"Padmé\"), like on MySQL. Without it SQLite ignores only the case of the English letters. Warning: it slows down the database significantly, text searches become several times slower.",
            "accentInsensitiveSearch": false
        },
        "mysql": {
            "host": "localhost",
            "port": 3306,
            "database": "pigallery2",
            "username": "",
            "password": ""
        }
    },
    "Indexing": {
        "//[cachedFolderTimeout]": "If there was no indexing in this time, it reindexes. (skipped if indexes are in DB and sensitivity is low).",
        "cachedFolderTimeout": 3600000,
        "//[reIndexingSensitivity]": "Set the reindexing sensitivity. High value check the folders for change more often.  Setting to never only indexes if never indexed or explicit running the Indexing Job.",
        "reIndexingSensitivity": "low",
        "//[excludeFolderList]": "Folders to skip. A name (e.g.: temp*) matches folders anywhere, supports * and ? and is case-sensitive. 'a/b' is relative to the images folder, '/a/b' is an absolute path.",
        "excludeFolderList": [
            ".Trash-1000",
            ".dtrash",
            "$RECYCLE.BIN"
        ],
        "//[excludeFileList]": "Skip folders that contain a file with any of these names.",
        "excludeFileList": [],
        "//[excludeFilenameList]": "Photos and videos to skip by file name. Supports * and ?, case-sensitive. E.g.: ._* or *.rm",
        "excludeFilenameList": []
    },
    "//[AlbumCover]": "Specify a search query and sorting that the app can use to pick the best photo for an album and folder cover. There is no way to manually pick folder and album cover in the app. You can tag some of your photos with 'cover' and set that as search query or rate them to 5 and set sorting to descending by rating.",
    "AlbumCover": {
        "//[SearchQuery]": "Filters the sub-folders with this search query. If filter results no photo, the app will search again without the filter.",
        "SearchQuery": {
            "type": 100,
            "value": ""
        },
        "//[Sorting]": "If multiple cover is available sorts them by these methods and selects the first one. Using random sorting does not allow to use any other sorting method.",
        "Sorting": [
            {
                "method": "Rating",
                "ascending": false
            },
            {
                "method": "Date",
                "ascending": false
            }
        ]
    },
    "Duplicates": {
        "//[listingLimit]": "Maximum number of duplicates to list.",
        "listingLimit": 1000
    },
    "//[Messaging]": "The App can send messages (like photos on the same day a year ago. aka: \"Top Pick\"). Here you can configure the delivery method.",
    "Messaging": {
        "//[Email]": "The app uses Nodemailer in the background for sending e-mails. Refer to https://nodemailer.com/usage/ if some options are not clear.",
        "Email": {
            "//[emailFrom]": "Some services do not allow sending from random e-mail addresses. Set this accordingly.",
            "emailFrom": "noreply@pigallery2.com",
            "smtp": {
                "//[host]": "SMTP host server",
                "host": "",
                "//[port]": "SMTP server's port",
                "port": 587,
                "//[secure]": "Is the connection secure. See https://nodemailer.com/smtp/#tls-options for more details",
                "secure": false,
                "//[requireTLS]": "if this is true and secure is false then Nodemailer (used library in the background) tries to use STARTTLS. See https://nodemailer.com/smtp/#tls-options for more details",
                "requireTLS": true,
                "//[user]": "User to connect to the SMTP server.",
                "user": "",
                "//[password]": "Password to connect to the SMTP server.",
                "password": ""
            }
        }
    },
    "Jobs": {
        "//[maxSavedProgress]": "Job history size.",
        "maxSavedProgress": 20,
        "//[mediaProcessingBatchSize]": "Jobs load this many photos or videos from the DB for processing at once.",
        "mediaProcessingBatchSize": 1000,
        "scheduled": [
            {
                "name": "Indexing",
                "jobName": "Indexing",
                "config": {
                    "indexChangesOnly": true
                },
                "allowParallelRun": false,
                "trigger": {
                    "type": "never",
                    "periodicity": 7,
                    "atTime": 0
                }
            },
            {
                "name": "Album Cover Filling",
                "jobName": "Album Cover Filling",
                "config": {},
                "allowParallelRun": false,
                "trigger": {
                    "type": "after",
                    "periodicity": 7,
                    "atTime": 0,
                    "afterScheduleName": "Indexing"
                }
            },
            {
                "name": "Photo Converting",
                "jobName": "Photo Converting",
                "config": {
                    "sizes": [
                        320
                    ],
                    "maxVideoSize": 800,
                    "indexedOnly": true
                },
                "allowParallelRun": false,
                "trigger": {
                    "type": "after",
                    "periodicity": 7,
                    "atTime": 0,
                    "afterScheduleName": "Album Cover Filling"
                }
            },
            {
                "name": "Video Converting",
                "jobName": "Video Converting",
                "config": {
                    "indexedOnly": true
                },
                "allowParallelRun": false,
                "trigger": {
                    "type": "after",
                    "periodicity": 7,
                    "atTime": 0,
                    "afterScheduleName": "Photo Converting"
                }
            },
            {
                "name": "Temp Folder Cleaning",
                "jobName": "Temp Folder Cleaning",
                "config": {
                    "indexedOnly": true
                },
                "allowParallelRun": false,
                "trigger": {
                    "type": "after",
                    "periodicity": 7,
                    "atTime": 0,
                    "afterScheduleName": "Video Converting"
                }
            }
        ]
    }
}
```

## Supported Directory Configuration (`.pg2conf`) Files

The following files can be placed in gallery directories to customize behavior (such as sorting, file upload permissions, and saved searches):

| File Name | Processing Side | Description |
| --- | --- | --- |
| `.order_ascending_date.pg2conf` | Client | Forces the directory contents to be sorted by date in ascending order. |
| `.order_ascending_filesize.pg2conf` | Client | Forces the directory contents to be sorted by filesize in ascending order. |
| `.order_ascending_name.pg2conf` | Client | Forces the directory contents to be sorted by name in ascending order. |
| `.order_ascending_rating.pg2conf` | Client | Forces the directory contents to be sorted by rating in ascending order. |
| `.order_descending_date.pg2conf` | Client | Forces the directory contents to be sorted by date in descending order. |
| `.order_descending_filesize.pg2conf` | Client | Forces the directory contents to be sorted by filesize in descending order. |
| `.order_descending_name.pg2conf` | Client | Forces the directory contents to be sorted by name in descending order. |
| `.order_descending_rating.pg2conf` | Client | Forces the directory contents to be sorted by rating in descending order. |
| `.order_random.pg2conf` | Client | Forces the directory contents to be sorted in a random order. |
| `.uploader.pg2conf` | Client | Whitelists the directory for file uploads. When enforced, users can only upload files to directories containing this file. |
| `.saved_searches.pg2conf` | Server | Stores saved searches (logical albums) at the directory level. These searches survive database resets and are loaded during directory indexing. |
