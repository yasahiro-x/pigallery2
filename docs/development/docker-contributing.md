# PiGallery2 Docker Contribution Guide

Remember to update all the Dockerfiles.

## Linting
To quality check your Dockerfile changes, you can use hadolint:

1. Start the Docker daemon if it's not already started: `sudo dockerd`
2. Change directory to the `docker/` folder.
3. Run hadolint on the Dockerfiles:
```bash
docker run --rm -i -v ./.config/hadolint.yml:/.config/hadolint.yaml hadolint/hadolint < ./alpine/Dockerfile.build
docker run --rm -i -v ./.config/hadolint.yml:/.config/hadolint.yaml hadolint/hadolint < ./debian-trixie/Dockerfile.build
docker run --rm -i -v ./.config/hadolint.yml:/.config/hadolint.yaml hadolint/hadolint < ./debian-trixie/selfcontained/Dockerfile
```

Fix errors and warnings or add them to the ignore list of the [hadolint configuration file](https://github.com/yasahiro-x/pigallery2/blob/rewrite/docker/.config/hadolint.yml) if there is a good reason for that. Read more [here](https://github.com/hadolint/hadolint).

### Building the docker image locally (Docs are as-it-is, no further support provided for this)

The source code is not enough: build and pack it first with `npm run create-release` (this fork has no release packages), then build the image from the packed release:

```bash
npm run create-release
mv release pigallery2-release
docker build --progress=plain -f docker/debian-trixie/Dockerfile.build -t local-pg .
```
