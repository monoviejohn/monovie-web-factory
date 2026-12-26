# Security Record

Updated by `/security`. Record what was inspected; do not paste secrets or keys here.

## Environment and secrets

- [ ] No secrets in the repository or client bundle (only intended `NEXT_PUBLIC_*` values are public)
- [ ] `.env.example` lists every variable without real values
- [ ] Production credentials are not present in the agent/developer environment

## Authentication and authorization

- [ ] Not applicable (public site) / [ ] Reviewed: 
- [ ] Every protected route and action checks the user server-side

## Server actions and API routes

- [ ] Inputs validated on the server
- [ ] Rate limiting or abuse protection on public endpoints (forms, sign-up)
- [ ] Errors do not leak internals

## Payments and webhooks (if applicable)

- [ ] Webhook signatures verified
- [ ] Prices and amounts computed server-side

## Database permissions (if applicable)

- [ ] Row-level policies / least-privilege roles reviewed

## Privacy

- [ ] Privacy policy real and linked; consent checkbox on forms that collect personal data
- [ ] Cookie banner enabled where contract Addendum B applies

## Findings

| Issue | Severity | Status |
| --- | --- | --- |
|  |  |  |
