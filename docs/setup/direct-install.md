# Direct Installation (Unsupported)

!!! danger "Unsupported Installation Method"
    Running PiGallery2 natively (non-Docker) is possible but **not officially supported**. The maintainer will not answer questions or fix bugs specifically related to native installations. For the best experience and support, use the [Docker Installation](docker.md).

## Prerequisites
- **Node.js**: The app requires Node.js (check `package.json` for supported versions).
- **Build Tools**: Required for building some native modules.
  ```bash
  sudo apt-get install build-essential libkrb5-dev gcc g++
  ```

## Installation

### 1. Install Node.js
```bash
curl -sL https://deb.nodesource.com/setup_26.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2. Install PiGallery2

There are no release packages of this fork; build it from source.

**Note**: Requires ~2GB of memory for building.
```bash
git clone -b rewrite https://github.com/yasahiro-x/pigallery2.git
cd pigallery2
npm install
npm run build
```

## Running the App
```bash
npm start
```
Default credentials: `admin` / `admin`.

**Warning:** PiGallery2 does not limit the request rate itself (e.g. password guessing on the login page).
Before making it reachable from the internet, put a reverse proxy with rate limiting in front of it, like the [nginx.conf](https://github.com/yasahiro-x/pigallery2/blob/rewrite/docker/docker-compose/default/nginx.conf) of the Docker setup.

## Configuration
- Run the app once to generate `config.json`.
- Edit `config.json` manually or use the Settings UI.
- Use command-line switches for quick overrides:
  ```bash
  npm start -- --Server-port=8080
  ```
