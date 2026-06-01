# ERP Platform - Security Architecture

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Authorization (RBAC)](#authorization-rbac)
4. [Rate Limiting](#rate-limiting)
5. [Input Validation](#input-validation)
6. [Data Protection](#data-protection)
7. [OWASP Top 10 Mitigations](#owasp-top-10-mitigations)
8. [Infrastructure Security](#infrastructure-security)
9. [Monitoring and Incident Response](#monitoring-and-incident-response)
10. [Compliance](#compliance)

---

## 1. Overview

Security is implemented at every layer of the ERP platform. As a multi-tenant SaaS handling
financial data, inventory, and personal information, security is a first-class concern.

### Security Principles

1. **Defense in Depth**: Multiple layers of security controls
2. **Least Privilege**: Users and services get minimum required access
3. **Zero Trust**: Verify every request, trust nothing by default
4. **Secure by Default**: All endpoints require authentication unless explicitly public
5. **Fail Secure**: On error, deny access rather than grant it

### Attack Surface

| Layer | Threats | Mitigations |
|-------|---------|-------------|
| Network | DDoS, MITM, port scanning | Nginx rate limiting, TLS 1.2+, firewall |
| Application | Injection, XSS, CSRF, IDOR | Input validation, CSP, CORS, tenant isolation |
| Authentication | Brute force, credential stuffing | Rate limiting, account lockout, bcrypt |
| Authorization | Privilege escalation, IDOR | RBAC, tenant guard, resource ownership checks |
| Data | Leakage, corruption, loss | Encryption, backups, audit logs |

---

## 2. Authentication

### JWT + Refresh Token Flow

```
1. User submits credentials (email + password)
       |
       v
2. Server validates against bcrypt hash (cost factor 12)
       |
       v
3. Generate access token (JWT, 15 min TTL)
   - Contains: user_id, tenant_id, roles, permissions
   - Signed with RS256 or HS256 (256-bit secret)
       |
       v
4. Generate refresh token (opaque, 7 day TTL)
   - Stored in Redis as hash (SHA-256)
   - Associated with device fingerprint
       |
       v
5. Return tokens to client
   - Access token: stored in memory (not localStorage)
   - Refresh token: httpOnly, secure, sameSite=strict cookie
```

### Token Security

| Property | Access Token | Refresh Token |
|----------|-------------|---------------|
| Format | JWT (signed) | Opaque UUID |
| Storage (client) | Memory only | httpOnly cookie |
| Lifetime | 15 minutes | 7 days |
| Revocable | No (short-lived) | Yes (Redis blacklist) |
| Contains PII | Minimal (user_id, tenant_id) | None |
| Rotation | On refresh | On use (rotate) |

### Password Security

- **Hashing**: bcrypt with cost factor 12 (adjustable)
- **Minimum length**: 8 characters
- **Complexity**: At least 1 uppercase, 1 lowercase, 1 digit
- **Breach check**: Optional check against HaveIBeenPwned API
- **History**: Last 5 passwords cannot be reused
- **Expiry**: Optional policy (90 days for enterprise plans)

### Account Protection

- **Failed login lockout**: 5 attempts, then 15-minute lockout
- **Progressive delay**: Each failed attempt adds 2s delay
- **IP-based blocking**: 20 failed attempts from same IP triggers temporary ban
- **Device tracking**: New device login triggers email notification
- **Concurrent sessions**: Configurable limit (default: 5 per user)
- **Session invalidation**: Admin can revoke all sessions for a user

### Multi-Factor Authentication (MFA)

- TOTP (Time-based One-Time Password) via authenticator apps
- Email OTP as fallback
- Required for admin/owner roles (configurable per tenant)
- Recovery codes generated on MFA setup (10 single-use codes)

---

## 3. Authorization (RBAC)

### Permission Model

```
Permission = Resource + Action + Condition (optional)

Example: products.update.own
         ^^^^^^^  ^^^^^^  ^^^
         Resource Action  Condition
```

### RBAC Matrix

| Role | Products | Warehouse | POS | CRM | Finance | HR | Admin |
|------|----------|-----------|-----|-----|---------|----| ------|
| Owner | CRUD+M | CRUD+M | CRUD+M | CRUD+M | CRUD+M | CRUD+M | Full |
| Admin | CRUD+M | CRUD+M | CRUD+M | CRUD+M | CRUD+M | CRUD+M | Read |
| Manager | CRUD | CRUD | CRUD | CRUD | Read | Read | - |
| Cashier | Read | Read | CRUD | Read | - | - | - |
| Accountant | Read | Read | Read | Read | CRUD+M | Read | - |
| Warehouse | Read | CRUD+M | - | - | - | - | - |
| HR Manager | Read | - | - | - | Read | CRUD+M | - |
| Viewer | Read | Read | Read | Read | Read | Read | - |

Legend: C=Create, R=Read, U=Update, D=Delete, M=Manage (approve, export, bulk ops)

### Permission Resolution Algorithm

```typescript
function checkPermission(user, resource, action, resourceInstance?):
  1. Get user roles from cache (Redis, TTL 5 min)
  2. Aggregate all permissions from all roles
  3. Check for explicit DENY (takes precedence)
  4. Check for wildcard permission (admin: *.*)
  5. Check for resource wildcard (products.*)
  6. Check for exact permission (products.update)
  7. If conditional permission (products.update.own):
     a. Load resource instance
     b. Evaluate condition (created_by === user.id)
  8. Return ALLOW or DENY
```

### Tenant Isolation Guard

Every API request passes through the TenantGuard:

1. Extract `tenant_id` from JWT claims
2. Verify tenant exists and is active (cached check)
3. Inject `tenant_id` into request context
4. TypeORM subscriber adds `WHERE tenant_id = ?` to all queries
5. Create/update operations automatically set `tenant_id`

**Critical**: Cross-tenant data access is architecturally impossible because:
- All entity repositories are scoped by tenant
- Direct SQL queries are forbidden (only TypeORM query builder)
- API responses are filtered by tenant before serialization

---

## 4. Rate Limiting

### Tiers and Configuration

| Endpoint Pattern | Limit | Window | Strategy |
|-----------------|-------|--------|----------|
| `POST /auth/login` | 5 | 1 min | Per IP |
| `POST /auth/register` | 3 | 10 min | Per IP |
| `POST /auth/forgot-password` | 3 | 15 min | Per email |
| `GET /api/v1/*` | 100 | 1 min | Per user |
| `POST /api/v1/*` | 50 | 1 min | Per user |
| `POST /files/upload` | 10 | 1 min | Per user |
| `GET /analytics/*` | 20 | 1 min | Per user |
| WebSocket messages | 100 | 1 min | Per connection |

### Implementation

```typescript
// NestJS Throttler configuration
@Module({
  imports: [
    ThrottlerModule.forRoot({
      ttl: 60,          // 60 seconds window
      limit: 100,       // 100 requests per window
      storage: new ThrottlerStorageRedisService(redis),
    }),
  ],
})
```

### DDoS Protection

- Nginx connection limiting (50 concurrent per IP)
- Request body size limit (1MB default, 50MB for uploads)
- Slowloris protection (client_body_timeout, client_header_timeout)
- Geographic blocking capability (if needed)
- CloudFlare/AWS Shield for production

---

## 5. Input Validation

### Validation Strategy

All input is validated at multiple levels:

1. **Transport**: Nginx rejects oversized requests
2. **DTO Layer**: class-validator decorators validate shape and types
3. **Business Layer**: Service methods validate business rules
4. **Database Layer**: CHECK constraints, NOT NULL, UNIQUE

### DTO Validation Example

```typescript
export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Matches(/^[a-zA-Z0-9-]+$/)
  sku?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(999999999.99)
  selling_price: number;

  @IsEnum(ProductType)
  type: ProductType;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  attributes?: Record<string, unknown>;
}
```

### Sanitization

- HTML entities escaped in all text outputs
- SQL parameterized queries only (TypeORM handles this)
- File names sanitized (alphanumeric + dash + underscore only)
- URL parameters decoded and validated
- JSON parsing with depth limit (10 levels max)
- JSONB fields validated against expected schema

---

## 6. Data Protection

### Encryption

| Data Type | At Rest | In Transit |
|-----------|---------|------------|
| Passwords | bcrypt (irreversible hash) | TLS 1.2+ |
| JWT tokens | N/A (short-lived) | TLS 1.2+ |
| Refresh tokens | SHA-256 hash in Redis | httpOnly cookie + TLS |
| API keys | SHA-256 hash in DB | TLS 1.2+ |
| File uploads | AES-256 (MinIO server-side) | TLS 1.2+ |
| Database | PostgreSQL TDE (optional) | SSL connections |
| Backups | AES-256-GCM encryption | Encrypted transfer |
| PII fields | Application-level encryption (optional) | TLS 1.2+ |

### Data Retention

| Data Type | Retention | After Expiry |
|-----------|-----------|-------------|
| Audit logs | 2 years | Archive to cold storage |
| Sessions | 7 days (refresh token TTL) | Auto-deleted |
| Failed login attempts | 30 days | Auto-purged |
| Deleted records (soft) | 90 days | Hard delete (GDPR) |
| File uploads | Until tenant deletes | Hard delete from MinIO |
| Analytics aggregates | Indefinite | Anonymized |

### PII Handling

- Personal data fields identified in schema documentation
- Export capability for GDPR data subject requests
- Anonymization utility for deleted accounts
- Access logs for PII fields (audit_logs)
- Data minimization: only collect what's needed

---

## 7. OWASP Top 10 Mitigations

### A01: Broken Access Control

- RBAC enforced via NestJS Guards on every endpoint
- Tenant isolation via TypeORM global scopes
- Resource ownership verified before update/delete
- Direct object reference prevention (UUID + tenant check)
- CORS restricted to known origins
- Directory listing disabled

### A02: Cryptographic Failures

- bcrypt for passwords (cost 12)
- JWT signed with HS256 (256-bit secret) or RS256
- TLS 1.2+ enforced (HSTS header)
- No sensitive data in URLs or logs
- Secure random for tokens (crypto.randomUUID)
- Encryption keys rotated quarterly

### A03: Injection

- SQL: TypeORM parameterized queries exclusively
- NoSQL: N/A (PostgreSQL only)
- Command: No shell execution in application code
- LDAP: N/A
- XPath: N/A
- Template: Handlebars with auto-escaping for email templates

### A04: Insecure Design

- Threat modeling during design phase
- Business logic validation in service layer
- Rate limiting on sensitive operations
- Account lockout after failed attempts
- Transaction limits configurable per role

### A05: Security Misconfiguration

- Hardened Docker images (non-root, minimal base)
- Default credentials never used in production
- Error messages sanitized (no stack traces in production)
- Unnecessary HTTP methods disabled
- Security headers (Helmet middleware)
- Regular dependency audits

### A06: Vulnerable and Outdated Components

- Automated dependency scanning (Dependabot, Snyk)
- Weekly `pnpm audit` in CI pipeline
- Docker image scanning (Trivy)
- LTS versions of Node.js and PostgreSQL
- Automated patch updates for non-breaking changes

### A07: Identification and Authentication Failures

- Multi-factor authentication support
- Password complexity requirements
- Account lockout policy
- Session management (concurrent limit, idle timeout)
- Secure password reset flow (time-limited tokens)
- No default/weak credentials

### A08: Software and Data Integrity Failures

- CI/CD pipeline integrity (signed commits, branch protection)
- Docker image signing (Content Trust)
- Dependency lock files (pnpm-lock.yaml)
- Subresource Integrity for CDN assets
- Database migration checksums

### A09: Security Logging and Monitoring Failures

- Structured logging (JSON format) for all requests
- Security events logged: login, failed login, permission denied, data export
- Real-time alerting on suspicious patterns
- Log integrity (append-only, centralized ELK)
- Audit trail for all data modifications
- 90-day log retention minimum

### A10: Server-Side Request Forgery (SSRF)

- Webhook URLs validated against allowlist
- Internal network ranges blocked for outbound requests
- DNS rebinding protection
- File upload URL validation
- Integration API calls through proxy with restrictions

---

## 8. Infrastructure Security

### Network Security

- Private VPC for all services
- Network policies (Kubernetes) restrict pod-to-pod communication
- Database accessible only from application pods
- Redis accessible only from application pods
- No public IPs on internal services
- Bastion host for SSH access (key-based only)

### Container Security

- Non-root user in all containers
- Read-only filesystem where possible
- No privileged containers
- Resource limits (CPU, memory) prevent resource exhaustion
- Image scanning in CI pipeline
- Minimal base images (Alpine)

### Secrets Management

- Kubernetes Secrets (encrypted at rest with etcd encryption)
- Environment variables for runtime secrets
- No secrets in Docker images or git
- Secret rotation via CI/CD (planned: HashiCorp Vault)
- API keys hashed before storage

### Security Headers

```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(self)
```

---

## 9. Monitoring and Incident Response

### Security Monitoring

| Event | Alert Level | Action |
|-------|-------------|--------|
| 5 failed logins (same user) | Warning | Log, temporary lockout |
| 20 failed logins (same IP) | High | IP ban, notify admin |
| Permission denied spike | Warning | Investigate |
| Unusual data export | High | Alert admin, require confirmation |
| New admin role assigned | Medium | Email notification to owner |
| Multiple password resets | Warning | Rate limit, investigate |
| API key usage from new IP | Medium | Notify key owner |
| Database query timeout spike | High | Performance investigation |

### Incident Response Plan

1. **Detection**: Automated alerts + manual monitoring
2. **Containment**: Isolate affected tenant/service
3. **Eradication**: Identify and fix vulnerability
4. **Recovery**: Restore from backup if needed
5. **Post-mortem**: Document, improve, communicate

---

## 10. Compliance

### Data Privacy

- GDPR-inspired data handling (data minimization, purpose limitation)
- Right to erasure (tenant data deletion on request)
- Data portability (full data export in JSON format)
- Consent management for marketing communications
- Privacy policy and terms of service acceptance tracking

### Security Certifications (Planned)

- SOC 2 Type II (Year 2)
- ISO 27001 (Year 3)
- PCI DSS (if payment processing added)

### Regular Security Activities

| Activity | Frequency | Responsible |
|----------|-----------|-------------|
| Dependency audit | Weekly (automated) | CI/CD |
| Penetration testing | Quarterly | External firm |
| Code review (security focus) | Every PR | Development team |
| Access review | Monthly | Admin |
| Secret rotation | Quarterly | DevOps |
| Backup restoration test | Monthly | DevOps |
| Incident response drill | Semi-annual | Full team |
| Security training | Annual | All staff |
