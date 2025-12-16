# salsa-ci-stats.debian.net

Infrasturcure as code for salsa-ci-stats.debian.net

To deploy, simply run:

    ansible-playbook --verbose --diff deploy.yml


## Domain management

See https://wiki.debian.org/DebianNetDomains and https://wiki.debian.org/DebianDotNet

### Alternative name: salsa-status.debian.net

The name of the service was at launch [salsa-status.debian.net](https://salsa-status.debian.net/) as the creators had an vision of including [all kinds of information about Salsa.debian.org](https://salsa.debian.org/salsa/todo/-/issues/41), but it didn't get traction and collaborators, so the plan was scaled down.

## Backend application

See [backend/](backend/).

## Frontend application

See [frontend/](frontend/).
