# PiGallery2 Docker Installation

[Docker](https://www.docker.com/) with [docker-compose](https://docs.docker.com/compose/) is the **official and recommended** way of installing and running PiGallery2. 

CI builds the image of this fork on every push to the `rewrite` branch and publishes it to the GitHub container registry as `ghcr.io/yasahiro-x/pigallery2`:

 - `rewrite`: the latest build of the `rewrite` branch.
 - `rewrite-<commit>`: the build of that commit, to go back to an earlier version.

**Note**: Some changes need a database rebuild (done automatically on startup) or config changes; see [RELEASE_NOTES.md](https://github.com/yasahiro-x/pigallery2/blob/rewrite/RELEASE_NOTES.md).

Only `amd64` images are built. On a 64-bit Raspberry Pi (`arm64`), [build the image yourself](#build-the-docker-image-on-your-own).

It contains all necessary dependencies, auto-restarts on reboot, supports HTTPS, and is easy to upgrade.

## 0. Install Docker (recommended)
Official installation guide [here](https://docs.docker.com/install/), but this will most likely do the trick on a Raspberry Pi ([source](https://dev.to/rohansawant/installing-docker-and-docker-compose-on-the-raspberry-pi-in-5-simple-steps-3mgl)): 
```bash
curl -sSL https://get.docker.com | sh
``` 

## I. Docker Compose
It is recommended to use [docker-compose](https://docs.docker.com/compose/) to run PiGallery2.

### I.0 Docker Compose
The install script above also installs the Compose plugin. Check it with `docker compose version`.

### I.1 Get docker-compose.yml file
Download [docker-compose/default/docker-compose.yml](https://github.com/yasahiro-x/pigallery2/blob/rewrite/docker/docker-compose/default/docker-compose.yml) and 
[docker-compose/default/nginx.conf](https://github.com/yasahiro-x/pigallery2/blob/rewrite/docker/docker-compose/default/nginx.conf).

Edit `docker-compose.yml` at the `# CHANGE ME` lines to point the volumes to the right `image` and `tmp` directories.
Edit `nginx.conf` at the `# CHANGE ME` lines by replacing `yourdomain.com` with your domain address.

**Note**: Do not change the `image` and `tmp` paths in the `config.json` or UI; only use Docker `volume` settings. See [here](https://github.com/bpatrik/pigallery2/issues/114#issuecomment-570006336) and [here](https://github.com/bpatrik/pigallery2/issues/119).

**Note:** We are using nginx as reverse proxy to handle https and do proper HTTP queuing, gzipping, rate limiting, etc. Full nginx-based docker-compose tutorial [here](https://www.domysee.com/blogposts/reverse-proxy-nginx-docker-compose).

**Note 2:** You can skip nginx, by using [docker-compose/pigallery2-only/docker-compose.yml](https://github.com/yasahiro-x/pigallery2/blob/rewrite/docker/docker-compose/pigallery2-only/docker-compose.yml).

**Warning:** PiGallery2 does not limit the request rate itself: nothing slows down password guessing on the login page, and nothing stops a client from flooding the server with requests.
The `nginx.conf` above does both (see its `limit_req` lines). If you skip nginx or use another reverse proxy, set up rate limiting there before making the gallery reachable from the internet.

**Note 3:** To log the real client IP of failed logins (e.g. for fail2ban) instead of the IP of the nginx container, set `Server.trustProxy` (Settings, "Under the hood" mode) to `uniquelocal`. See the [Fail2Ban guide](advanced/fail2ban.md).

**Note 4:** The example files mount the photo folder read-only (`:ro`). Admins can delete photos from the lightbox only if you drop `:ro`; on a read-only folder deleting shows an error and changes nothing.

### I.1.a Get SSL Certificate with Certbot
Install Certbot: https://certbot.eff.org/. (Certbot uses letsencrypt to get free certificate).
Then get your certificate: 
```bash
certbot certonly --standalone -d yourdomain.com
```
**Note:** if you get an error like `Problem binding to port 80: Could not bind to IPv4 or IPv6.` then a service is running on port 80. If it's a fresh raspberry install, it's potentially nginx, you can disable it with `sudo systemctl disable nginx` [details here](https://askubuntu.com/questions/177041/nginx-disable-autostart).

### I.1.b Start Docker Compose
In the folder that has `docker-compose.yml`:
```bash
docker compose up -d
```
`-d` runs it as a daemon. Remove it, so you will see the logs. 

After the containers are up and running, go to `yourdomain.com` and log in with user: `admin` pass: `admin` and set up the page in the settings. 
Full list of configuration options are available at the [configuration page](../user-guide/configuration.md).

**Note:** `docker-compose.yml` contains `restart:always`, so the containers will be automatically started after reboot ([read more here](https://stackoverflow.com/questions/43671482/how-to-run-docker-compose-up-d-at-system-start-up)).

### I.2 Upgrade to newer version

```bash
docker compose pull # get new version
docker compose down # stop running container
docker system prune # from time to time its nice to clean up docker
docker compose up -d # start containers
```

## II. Without Docker Compose
If you want to run the container by yourself, here you go:

```bash
docker run \
   -p 80:80 \
   -e NODE_ENV=production \
   -v <path to your config file folder>:/app/data/config \
   -v <path to your db file folder>:/app/data/db \
   -v <path to your images folder>:/app/data/images \
   -v <path to your temp folder>:/app/data/tmp \
   ghcr.io/yasahiro-x/pigallery2:rewrite
```

After the container is up and running, go to `http://localhost` and log in with user: `admin` pass: `admin` and set up the page in the settings. 

**Note**: even with `memory` db, pigallery2 creates a db file for storing user credentials (if enabled), so mounting (with `-v`) the `/app/data/db` folder is recommended.

**Note 2**: Do not change the `image` and `tmp` paths in the `config.json` or UI; only use Docker `volume` settings. See [here](https://github.com/bpatrik/pigallery2/issues/114#issuecomment-570006336) and [here](https://github.com/bpatrik/pigallery2/issues/119).

## Build the Docker image on your own
 
You can clone the repository and build the image, or you can just use the 'self-contained' Dockerfile: [debian-trixie/selfcontained/Dockerfile](https://github.com/yasahiro-x/pigallery2/blob/rewrite/docker/debian-trixie/selfcontained/Dockerfile)
Note: 'self-contained' is not well tested, bug fix PRs are welcome.

### Older browsers

The frontend supports the browsers that [Angular supports](https://angular.dev/reference/versions#browser-support).
An older browser (e.g. Safari on iOS 15) shows "This browser is too old" instead of the gallery.
If you need such a browser, you can build the image for it yourself with the 'self-contained' Dockerfile.
Its `BROWSERSLIST` build argument sets the [browsers](https://browsersl.ist/) that the frontend is built for:

```bash
curl -O https://raw.githubusercontent.com/yasahiro-x/pigallery2/rewrite/docker/debian-trixie/selfcontained/Dockerfile
docker build --build-arg BROWSERSLIST="defaults, iOS >= 15.4" -t pigallery2-old-browsers .
```

Then use `pigallery2-old-browsers` instead of `ghcr.io/yasahiro-x/pigallery2:rewrite` in your `docker-compose.yml` or `docker run` command.
This is not supported: it builds the latest state of the `rewrite` branch, only changes the JavaScript syntax
(missing browser APIs are not added), and a later version may need a newer browser again.
iOS 15.4 is the oldest Safari that works this way; earlier versions lack APIs that the app uses.

## Contributing to Docker
See the [Docker Contribution Guide](../development/docker-contributing.md).
