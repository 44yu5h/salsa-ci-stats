# Salsa CI Dashboard (WIP)

The dashbaord lives at https://salsa-ci-stats.debian.net/ for now.

The backend for this dashboard is in [../backend/](../backend/). The job of the backend is to collect, process and store packages, pipelines, and jobs' data from Salsa CI, and then serve it to the frontend through a RESTful API.

### Development Setup

1. Clone the repository

```bash
git clone https://salsa.debian.org/salsa-ci-team/stats.git
cd salsa-ci-stats/frontend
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
