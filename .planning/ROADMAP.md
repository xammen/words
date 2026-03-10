# Dictt - Roadmap

## Milestone 1: MVP Fonctionnel

### Phase 01: Foundation & Setup
**Goal:** Projet initialisé avec stack Cloudflare + React + Motion, prêt à développer
**Requirements:** [SETUP-01] Cloudflare Pages configuré, [SETUP-02] Structure React/Vite, [SETUP-03] Motion installé, [SETUP-04] Durable Objects scaffold
**Plans:** 2/2 plans complete

Plans:
- [x] 01-01-PLAN.md — Scaffold React + Vite + Motion + Tailwind (2026-03-10)
- [x] 01-02-PLAN.md — Durable Objects backend setup (2026-03-10)

---

### Phase 02: Session System
**Goal:** Système de sessions avec codes (création, join, état partagé)
**Requirements:** [SESSION-01] Création session avec code unique, [SESSION-02] Join via code, [SESSION-03] État temps réel via Durable Objects, [SESSION-04] Gestion participants
**Plans:** 1/1 plans complete

Plans:
- [x] 02-01-PLAN.md — Types, protocole WebSocket, backend DO complet, client React (2026-03-10)

---

### Phase 03: Lecteur Interface
**Goal:** Interface prof avec texte qui défile, contrôles de session
**Requirements:** [READER-01] Saisie/import texte, [READER-02] Affichage texte défilant, [READER-03] Contrôles (start/pause/finish), [READER-04] Liste participants live
**Plans:** 1/1 plans complete

Plans:
- [x] 03-01-PLAN.md — Routing, pages Home/Reader, composants UI, intégration WebSocket (2026-03-10)

---

### Phase 04: Participant Interface  
**Goal:** Interface élève avec zone d'écriture temps réel
**Requirements:** [WRITER-01] Join screen avec code, [WRITER-02] Zone écriture plein écran, [WRITER-03] Sync état session, [WRITER-04] Blocage à la fin
**Plans:** 1/1 plans complete

Plans:
- [x] 04-01-PLAN.md — Modal join, zone écriture, intégration WebSocket Writer (2026-03-10)

---

### Phase 05: Correction & Résultats
**Goal:** Système de correction IA et affichage des résultats
**Requirements:** [CORRECT-01] Appel API LLM pour correction, [CORRECT-02] Calcul score/erreurs, [CORRECT-03] Vue classement prof, [CORRECT-04] Révélation individuelle aux participants
**Plans:** 1/1 plans complete

Plans:
- [x] 05-01-PLAN.md — Correction algorithmique, classement Reader, résultats participants (2026-03-10)

---

### Phase 06: Polish & Deploy
**Goal:** Animations finales, responsive, déploiement production
**Requirements:** [POLISH-01] Animations Motion partout, [POLISH-02] Responsive mobile, [POLISH-03] Deploy Cloudflare prod, [POLISH-04] Tests E2E basiques
**Plans:** 1/1 plans complete

Plans:
- [x] 06-01-PLAN.md — Typographie, animations, responsive, déploiement (2026-03-10)

---

## Stack Technique

| Composant | Choix | Raison |
|-----------|-------|--------|
| Frontend | React + Vite | Rapide, moderne |
| Animations | Framer Motion | Fluidité butter-smooth |
| Styling | Tailwind CSS | Utilité, rapidité |
| Backend | Cloudflare Workers | Edge, rapide |
| Temps réel | Durable Objects | WebSocket natif CF |
| Correction | OpenAI API | GPT-4 pour analyse fine |
| Hosting | Cloudflare Pages | Gratuit, CDN global |

## Métriques de Succès
- [ ] Session créée en <3 clics
- [ ] Join en <5 secondes
- [ ] Latence temps réel <100ms
- [ ] Correction en <5 secondes
- [ ] 0 friction UX
