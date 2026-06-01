# ERP Platform - Deployment and DevOps Documentation

## Table of Contents

1. [Overview](#overview)
2. [Local Development Setup](#local-development-setup)
3. [Docker Setup](#docker-setup)
4. [Kubernetes Architecture](#kubernetes-architecture)
5. [CI/CD Pipeline](#cicd-pipeline)
6. [Monitoring and Observability](#monitoring-and-observability)
7. [Logging](#logging)
8. [Backup and Disaster Recovery](#backup-and-disaster-recovery)
9. [Auto-scaling](#auto-scaling)
10. [Deployment Procedures](#deployment-procedures)

---

## 1. Overview

### Environment Tiers

| Environment | Purpose | URL | Deploy Trigger |
|-------------|---------|-----|----------------|
| Local | Development | localhost:3000/3001 | Manual |
| Development | Integration testing | dev.erp-platform.com | Push to develop |
| Staging | Pre-production validation | staging.erp-platform.com | Push to main |
| Production | Live system | erp-platform.com | Manual approval after staging |

### Infrastructure Requirements

| Component | Development | Staging | Production |
|-----------|------------|---------|------------|
| Backend pods | 1 | 2 | 3-15 (HPA) |
| Frontend pods | 1 | 1 | 2-8 (HPA) |
| PostgreSQL | Single (Docker) | Single (managed) | Primary + 2 replicas |
| Redis | Single (Docker) | Single (managed) | Cluster (3 nodes) |
| Storage | Local MinIO | Managed S3-compatible | Managed S3-compatible |
| Load Balancer | Nginx (Docker) | Cloud LB | Cloud LB + CDN |
| Monitoring | Docker compose | Basic | Full stack (Prometheus/Grafana) |

---

## 2. Local Development Setup

### Prerequisites

- Node.js 20+ (LTS)
- pnpm 8.15+
- Docker and Docker Compose
- Git

### Quick Start

```bash
# Clone repository
git clone git@github.com:org/erp-platform.git
cd erp-platform/erp

# Install dependencies
pnpm install

# Start infrastructure services
docker-compose -f infrastructure/docker/docker-compose.yml up -d postgres redis minio rabbitmq

# Run database migrations
pnpm db:migrate

# Seed development data
pnpm db:seed

# Start development servers (backend + frontend in parallel)
pnpm dev
```

### Service Ports (Local)

| Service | Port | URL |
|---------|------|-----|
| Backend API | 3000 | http://localhost:3000/api/v1 |
| Frontend | 3001 | http://localhost:3001 |
| PostgreSQL | 5432 | localhost:5432/erp_platform |
| Redis | 6379 | localhost:6379 |
| RabbitMQ | 5672/15672 | http://localhost:15672 (management UI) |
| MinIO | 9000/9001 | http://localhost:9001 (console) |
| Swagger Docs | 3000 | http://localhost:3000/docs |

---

## 3. Docker Setup

### Multi-stage Builds

Both backend and frontend use multi-stage Docker builds:

1. **deps**: Install dependencies with lock file
2. **builder**: Compile TypeScript, build production assets
3. **production**: Minimal runtime image (Alpine-based)

### Build Commands

```bash
# Build all images
docker-compose -f infrastructure/docker/docker-compose.yml build

# Build specific service
docker-compose -f infrastructure/docker/docker-compose.yml build backend

# Build with no cache
docker-compose -f infrastructure/docker/docker-compose.yml build --no-cache
```

### Image Sizes (Target)

| Image | Base | Target Size |
|-------|------|-------------|
| Backend | node:20-alpine | < 200MB |
| Frontend | node:20-alpine | < 150MB |
| Nginx | nginx:alpine | < 30MB |

### Health Checks

All containers include health checks:
- Backend: `GET /api/v1/health` (checks DB + Redis connectivity)
- Frontend: `GET /` (Next.js responds)
- PostgreSQL: `pg_isready`
- Redis: `redis-cli ping`
- RabbitMQ: `rabbitmq-diagnostics -q ping`

---

## 4. Kubernetes Architecture

### Cluster Layout

```
Kubernetes Cluster (erp-platform namespace)
+-----------------------------------------------------------+
| +--------+  +--------+  +--------+                        |
| |Backend |  |Backend |  |Backend |  (3-15 pods, HPA)     |
| |Pod 1   |  |Pod 2   |  |Pod 3   |                       |
| +--------+  +--------+  +--------+                        |
|                                                           |
| +--------+  +--------+                                    |
| |Frontend|  |Frontend|  (2-8 pods, HPA)                  |
| |Pod 1   |  |Pod 2   |                                   |
| +--------+  +--------+                                    |
|                                                           |
| +----------+  +-------+  +----------+  +------+          |
| |PostgreSQL|  | Redis |  | RabbitMQ |  | MinIO|          |
| | Primary  |  |Cluster|  |  Cluster |  |      |          |
| +----------+  +-------+  +----------+  +------+          |
+-----------------------------------------------------------+
        |
        v
[Ingress Controller - TLS, Rate Limiting, Routing]
        |
        v
[Internet / CDN / Load Balancer]
```

### Resource Allocation

| Component | CPU Request | CPU Limit | Memory Request | Memory Limit |
|-----------|-------------|-----------|----------------|--------------|
| Backend | 250m | 500m | 256Mi | 512Mi |
| Frontend | 100m | 250m | 128Mi | 256Mi |
| PostgreSQL | 500m | 2000m | 1Gi | 4Gi |
| Redis | 100m | 500m | 256Mi | 1Gi |
| RabbitMQ | 200m | 500m | 512Mi | 1Gi |

### Pod Disruption Budgets

- Backend: minAvailable 2 (ensures at least 2 pods during maintenance)
- Frontend: minAvailable 1
- Database: maxUnavailable 0 (never disrupt primary)

### Probes Configuration

All pods include three types of probes:
- **Startup Probe**: Allows slow startup (30s initial, 12 retries)
- **Liveness Probe**: Detects deadlocks (30s initial, 10s interval)
- **Readiness Probe**: Controls traffic routing (10s initial, 5s interval)

---

## 5. CI/CD Pipeline

### Pipeline Stages

```
[Push to branch]
       |
       v
[1. Lint and Format Check] ------> Fail: Block merge
       |
       v
[2. Type Check (tsc --noEmit)] --> Fail: Block merge
       |
       v
[3. Unit Tests (Jest)] ----------> Fail: Block merge
       |
       v
[4. Security Scan (Trivy)] ------> Warn/Fail
       |
       v
[5. Build Docker Images] --------> Push to registry (main/develop only)
       |
       v
[6. Deploy to Staging] ----------> Auto (develop branch)
       |
       v
[7. E2E Tests on Staging] -------> Validate deployment
       |
       v
[8. Deploy to Production] -------> Manual approval (main branch)
       |
       v
[9. Post-deploy verification] ---> Health checks, smoke tests
```

### Branch Strategy

| Branch | Purpose | Deploys To | Protection |
|--------|---------|-----------|------------|
| main | Production-ready code | Production | Required reviews, passing CI |
| develop | Integration branch | Staging | Required reviews, passing CI |
| feature/* | Feature development | None | CI runs on PR |
| hotfix/* | Emergency fixes | Production (fast-track) | 1 review minimum |

### Pipeline Duration Targets

| Stage | Target |
|-------|--------|
| Lint + Type Check | < 2 min |
| Unit Tests | < 5 min |
| Docker Build (cached) | < 5 min |
| Deploy (rolling) | < 3 min |
| Total Pipeline | < 15 min |

---

## 6. Monitoring and Observability

### Monitoring Stack

| Tool | Purpose | Access |
|------|---------|--------|
| Prometheus | Metrics collection | Internal only |
| Grafana | Dashboards and visualization | grafana.erp-platform.com |
| AlertManager | Alert routing and deduplication | Internal only |
| Jaeger | Distributed tracing | Internal only |
| Sentry | Error tracking and grouping | sentry.erp-platform.com |

### Key Metrics (RED Method)

- **Rate**: Requests per second (total and per endpoint)
- **Errors**: Error rate (4xx, 5xx) percentage
- **Duration**: Response time percentiles (p50, p95, p99)

### Alert Rules

| Alert | Condition | Severity | Action |
|-------|-----------|----------|--------|
| High Error Rate | > 5% 5xx for 5 min | Critical | Page on-call |
| High Latency | p95 > 2s for 5 min | Warning | Slack notification |
| Pod CrashLoop | > 3 restarts in 10 min | Critical | Page on-call |
| Disk Full | > 85% disk usage | Warning | Scale storage |
| Memory Pressure | > 90% for 10 min | Warning | Investigate leaks |
| DB Connection Pool | > 80% used | Warning | Scale or optimize |
| Certificate Expiry | < 14 days | Warning | Auto-renew check |
| Queue Backlog | > 1000 pending for 5 min | Warning | Scale workers |

### Grafana Dashboards

1. **System Overview**: Request rate, error rate, latency p50/p95/p99
2. **Database Performance**: Query time, connection pool, slow queries
3. **Cache Performance**: Hit rate, memory usage, eviction rate
4. **Business Metrics**: Active tenants, sales volume, stock alerts
5. **Security**: Failed logins, rate limit hits, suspicious activity

---

## 7. Logging

### Log Architecture

```
Application Pods --> Fluentd (DaemonSet) --> Elasticsearch --> Kibana
                                                          --> S3 (long-term)
```

### Log Format (Structured JSON)

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "level": "info",
  "service": "erp-backend",
  "pod": "erp-backend-abc123",
  "request_id": "req_uuid",
  "tenant_id": "tenant_uuid",
  "user_id": "user_uuid",
  "method": "POST",
  "path": "/api/v1/pos/sales",
  "status": 201,
  "duration_ms": 45,
  "message": "Sale created successfully"
}
```

### Log Levels

| Level | When Used | Examples |
|-------|-----------|---------|
| error | Unrecoverable errors | DB connection failed, unhandled exception |
| warn | Recoverable issues | Rate limit hit, deprecated API used |
| info | Business events | Sale created, user logged in, sync completed |
| debug | Development detail | Query executed, cache hit/miss |

### Log Retention

| Type | Hot (Elasticsearch) | Warm | Cold (S3) |
|------|---------------------|------|-----------|
| Application | 7 days | 30 days | 1 year |
| Access logs | 7 days | 30 days | 90 days |
| Audit logs | 90 days | 1 year | 5 years |
| Error logs | 30 days | 90 days | 1 year |

---

## 8. Backup and Disaster Recovery

### Backup Strategy

| Component | Method | Frequency | Retention |
|-----------|--------|-----------|-----------|
| PostgreSQL | pg_dump + WAL archiving | Continuous WAL, daily full | 30 days full, 7 days WAL |
| Redis | RDB snapshot | Every 6 hours | 7 days |
| MinIO (files) | Mirror replication | Continuous | Same as source |
| K8s configs | GitOps (declarative) | On every change | Git history |
| Secrets | Encrypted backup | Daily | 90 days |

### Recovery Objectives

| Scenario | RPO | RTO | Method |
|----------|-----|-----|--------|
| Database corruption | < 5 min | < 5 min | WAL replay (PITR) |
| Accidental deletion | < 1 hour | < 30 min | Daily backup restore |
| Single pod failure | 0 | < 30 sec | K8s self-healing |
| Node failure | 0 | < 2 min | Pod rescheduling |
| DB failover | < 1 min | < 1 min | Streaming replication |
| Full cluster loss | < 24 hours | < 1 hour | Backup + GitOps |
| Region failure | < 24 hours | < 4 hours | Cross-region restore |

### DR Procedure

1. Detection: Monitoring alerts trigger incident
2. Assessment: Determine scope (pod, node, cluster, region)
3. Communication: Status page update, team notification
4. Recovery: Execute appropriate procedure
5. Verification: Health checks, data integrity validation
6. Post-mortem: Document lessons learned

---

## 9. Auto-scaling

### Horizontal Pod Autoscaler (HPA)

**Backend:**
- Min replicas: 3
- Max replicas: 15
- Metrics: CPU (70%), Memory (80%), HTTP RPS (100 avg per pod)
- Scale up: max 2 pods per 60s, stabilization 60s
- Scale down: max 1 pod per 120s, stabilization 300s

**Frontend:**
- Min replicas: 2
- Max replicas: 8
- Metrics: CPU (75%), Memory (80%)
- Scale up: max 2 pods per 60s
- Scale down: max 1 pod per 120s, stabilization 300s

### Scaling Events

| Trigger | Scale Up | Scale Down |
|---------|----------|------------|
| Morning (9:00) | Proactive: min 5 pods | - |
| Lunch (12:00-14:00) | Reactive: CPU/RPS | - |
| Night (22:00-06:00) | - | Minimum 3 pods |
| Monthly closing | Proactive: min 8 pods | - |
| Sale events | Pre-scale + reactive | Gradual after event |

### Vertical Pod Autoscaler (VPA)

Used in recommendation-only mode:
- Monitors actual resource usage patterns
- Suggests optimal requests/limits quarterly
- Applied manually during planned maintenance

---

## 10. Deployment Procedures

### Standard Deployment (Rolling Update)

1. Merge PR to main/develop
2. CI/CD builds and pushes Docker images (tagged with SHA)
3. Kubectl updates deployment image tag
4. Rolling update: maxSurge=1, maxUnavailable=0
5. New pods must pass readiness probes before old pods terminate
6. Post-deploy health check verification

### Rollback Procedure

```bash
# Immediate rollback
kubectl rollout undo deployment/erp-backend -n erp-platform

# Rollback to specific revision
kubectl rollout undo deployment/erp-backend --to-revision=5

# Check history
kubectl rollout history deployment/erp-backend
```

### Database Migration Strategy

1. All migrations must be backward-compatible (additive only)
2. Run migration BEFORE deploying new application code
3. Destructive schema changes done in 3 phases:
   - Phase 1: Deploy code that stops using the column
   - Phase 2: Run migration to drop the column
   - Phase 3: Clean up any remaining references

### Zero-Downtime Checklist

- [ ] Database migrations are backward-compatible
- [ ] New endpoints do not break existing clients
- [ ] Feature flags guard incomplete features
- [ ] Health checks pass before traffic routing
- [ ] Rollback plan tested
- [ ] Monitoring dashboards open during deploy
- [ ] Team notified before production deploy

### Emergency Hotfix Process

1. Branch from main: hotfix/description
2. Minimal fix with tests
3. Fast-track PR (single reviewer)
4. Abbreviated CI (lint + test only)
5. Merge and deploy with approval
6. Monitor 30 minutes post-deploy
7. Cherry-pick to develop branch
8. Post-mortem within 24 hours
