# CloudWise

CloudWise is a cloud service-model and cost advisor built for Cloud Hackathon 2026 – Problem 2.

## Project overview

A workload planning application for comparing cloud service models, estimating monthly costs, and simulating elastic scaling.

## System parameters

The hackathon constants and fictional ABES Cloud rate card are centralized in `config/cloud.ts`:

- Target utilisation: 70% per instance
- Minimum instances: 1 at every hour
- Scale-up delay: 1 hour
- Month: 30 days / 720 hours

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## API

- `GET /api/health` – health check returning JSON status, project, problem number, timestamp and commit identifier.

## Environment variables

Copy `.env.example` to `.env.local` when Supabase integration is added. Never commit real credentials.

## Zero-cost declaration

The application is designed to use approved free tiers only. No payment card should be entered and no paid plan should be activated.

## Current implementation

The initial foundation includes the landing page, reusable navigation/footer, centralized cloud rate-card configuration, and health endpoint. Estimation, persistence, simulator and deployment features are implemented in subsequent development phases.
