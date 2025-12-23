# salsa-ci-stats.debian.net

Infrasturcure as code for salsa-ci-stats.debian.net

To deploy, simply run:

    ansible-playbook --verbose --diff deploy.yml

## TLS certificate management

Currently some parts of the Nginx and Certbot configuration are not automated in Ansible. Relevant manual commands to be aware of:

    # View enabled Nginx sites
    ls -la /etc/nginx/sites-enabled/

    # Validate Nginx settings without reloading service
    sudo nginx -t

    # Reload Nginx
    sudo systemctl reload nginx

    # Activate Certbot
    sudo certbot certonly --nginx -d salsa-ci-stats.debian.net


## Domain management

See https://wiki.debian.org/DebianNetDomains and https://wiki.debian.org/DebianDotNet

### Alternative name: salsa-status.debian.net

The name of the service was at launch [salsa-status.debian.net](https://salsa-status.debian.net/) as the creators had an vision of including [all kinds of information about Salsa.debian.org](https://salsa.debian.org/salsa/todo/-/issues/41), but it didn't get traction and collaborators, so the plan was scaled down.

## Backend application

See [backend/](backend/).

## Frontend application

See [frontend/](frontend/).

## Matrix/IRC

Salsa CI room: [#salsaci:matrix.debian.social](https://matrix.to/#/#salsaci:matrix.debian.social)
