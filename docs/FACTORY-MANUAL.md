# Monovie Web Factory Operating Manual

## The production loop

Discover → Architect → Design → Build → Verify → Release → Learn.

## Improvement loop

Every repeated problem must become one of:
- a rule, if it is a universal constraint;
- a skill, if it is specialized expertise;
- a workflow, if it is a repeatable sequence;
- a test, if it is a recurring defect;
- an MCP integration, if a trusted external tool can provide reliable context/action.

## Agent hierarchy

Lead agent:
- owns project state
- reads source-of-truth documents
- coordinates specialists
- decides when gates are passed

Specialists:
- UI
- architecture/data
- commerce/booking
- SEO/performance
- QA/security

Do not allow multiple agents to modify the same high-risk files without ownership boundaries.

## Change control

Classify requests:
- defect
- content update
- design adjustment
- feature
- scope change

Scope changes require explicit acknowledgement before significant implementation.

## Release gates

Requirements PASS
→ Architecture PASS
→ Design PASS
→ Implementation PASS
→ QA PASS
→ Security PASS
→ SEO PASS
→ Performance PASS
→ Client Review PASS
→ Deployment PASS
→ Handover PASS
