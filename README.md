# PiGallery2 (rewrite fork)
[![CI](https://github.com/yasahiro-x/pigallery2/actions/workflows/ci.yml/badge.svg?branch=rewrite)](https://github.com/yasahiro-x/pigallery2/actions/workflows/ci.yml)
[![Docker image](https://github.com/yasahiro-x/pigallery2/actions/workflows/docker-fork.yml/badge.svg)](https://github.com/yasahiro-x/pigallery2/actions/workflows/docker-fork.yml)

A fast, directory-first, self-hosted photo gallery, built for home servers like a NAS.
Point it at your photo folder and browse it as it is: PiGallery2 never modifies your photos (admins can delete one from the lightbox).

This is a fork of [bpatrik/pigallery2](https://github.com/bpatrik/pigallery2) on the `rewrite` branch:
a smaller, faster gallery on the same stack. It drops sharing links, uploads, downloads, maps and faces;
GPS coordinates (as text), the place-name search and face names written as keywords stay.
[RELEASE_NOTES.md](RELEASE_NOTES.md) lists the changes, marked "(rewrite fork)".

![PiGallery2 demo](docs/assets/demo.gif)

## 🚀 Key features

- **⚡ Fast**: light on the server, so a NAS runs it next to everything else.
- **✔️ Simple**: point it to your photos and you are ready.
- **📁 Directory-first**: shows your folder structure as it is.
- **🔒 Read-only**: your photos are never modified; only admins can delete one.

Search, albums and more: see the [full feature list](docs/features.md).

## 🏁 Getting started

Docker is the supported way to run it. CI builds an `amd64` image of every push to `rewrite`
(`:rewrite` is the latest build, `:rewrite-<commit>` a specific one):

```bash
docker run -d -p 80:80 \
  -v <config folder>:/app/data/config \
  -v <db folder>:/app/data/db \
  -v <photos folder>:/app/data/images:ro \
  -v <temp folder>:/app/data/tmp \
  ghcr.io/yasahiro-x/pigallery2:rewrite
```

Then open `http://localhost`, log in with `admin` / `admin` and change the password in the settings.
Drop `:ro` from the photos volume if admins should be able to delete photos.

PiGallery2 does not rate limit requests itself, so put a reverse proxy in front of it before you expose it to the internet.
The [Docker guide](docs/setup/docker.md) has a docker-compose setup with nginx and HTTPS.
A [native install](docs/setup/direct-install.md) is possible, but not supported.

## 📖 Documentation

- [Features](docs/features.md)
- [FAQ](docs/faq.md)
- [Configuration](docs/user-guide/configuration.md)
- [User rights](docs/user-guide/user-rights.md)

## 📱 Apps & 3rd party tools

- **Install it as an app**: PiGallery2 is a PWA, so you can install it on your phone as it is (browser menu -> *Add to Home screen*).
- **[Extensions](extension/REPOSITORY.md)**: community extensions that you can install from the settings page.

3rd party tools are made by others, and this fork takes no responsibility for them. [More details](docs/third-party.md).

## 🤝 Contributing

Read the [contribution guide](docs/development/contributing.md) before you start.
Using an AI coding agent? See [AGENTS.md](AGENTS.md).
Bugs that also exist upstream are best reported to [bpatrik/pigallery2](https://github.com/bpatrik/pigallery2/issues).

## ❤️ Credits

PiGallery2 is written by [Patrik J. Braun](https://github.com/bpatrik). If you like it, consider
[sponsoring the author on GitHub](https://github.com/sponsors/bpatrik) or [on Ko-fi](https://ko-fi.com/pigallery2).

## License

[MIT](LICENSE)
