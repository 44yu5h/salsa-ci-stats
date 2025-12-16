# Salsa CI Dashboard (WIP)

The dashbaord lives at https://44yu5h.pages.debian.net/ci-dashboard/ for now and is currently under development.

For testing, one can opt-in to register their Salsa CI pipelines in the following way:

```yaml
include:
  - https://salsa.debian.org/salsa-ci-team/pipeline/raw/master/recipes/debian.yml
  - https://salsa.debian.org/44yu5h/ci-dashboard/raw/main/register-salsa-ci-pipeline.yml
```

This will register the pipeline from the `extract-source` job and should be visbile on the Dashboard within 2 hours of finishing of the pipeline.

Another way of registering pipelines would be to use the script in [the yaml config](https://salsa.debian.org/44yu5h/ci-dashboard/blob/main/register-salsa-ci-pipeline.yml) either in a job or manually on a local terminal.

Suggestion are welcome either at [#413](https://salsa.debian.org/salsa-ci-team/pipeline/-/issues/413) or on [salsa-ci](https://wiki.debian.org/Teams/SalsaCI) matrix channel

The backend for this dashboard is [here](https://salsa.debian.org/44yu5h/salsa-ci-dashboard-backend) and is hosted on Render. The job of the backend is to collect, process and store packages, pipelines, and jobs' data from Salsa CI, and then serve it to the frontend through a RESTful API.

### Development Setup

1. Clone the repository

```bash
git clone https://salsa.debian.org/44yu5h/ci-dashboard.git
cd ci-dashboard
```

2. Install dependencies

```
npm install
```

3. Copy `.env.example` to `.env` and populate it.
4. Start the dev server

```
npm run dev
```
