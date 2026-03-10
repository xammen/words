# Dictt - Application de Dictées Collaboratives

## Vision
Une webapp ultra-épurée pour faire des dictées en petit groupe. Le prof lit, les élèves écrivent, l'IA corrige.

## Concept
- **Lecteur (prof)** : Crée une session avec un code, voit le texte qui défile, contrôle le rythme
- **Participants (2-5)** : Rejoignent via code, écrivent en temps réel
- **Fin** : Le prof clique "Finir" → écriture bloquée
- **Correction** : IA corrige, génère classement (visible prof d'abord)
- **Partage** : Le prof révèle les notes individuellement

## Principes de Design
- **Minimaliste extrême** — que l'essentiel
- **Typographie imposante** — grand texte, lisibilité max
- **Fluidité** — animations Motion, transitions butter-smooth
- **Pas de friction** — code session style Kahoot, pas de comptes

## Contraintes Techniques
- **Hosting** : Cloudflare (Pages + Workers + Durable Objects pour le temps réel)
- **Stack** : React + Motion (Framer Motion) pour la fluidité
- **Temps réel** : WebSockets via Cloudflare Durable Objects
- **Correction** : API LLM (OpenAI/Claude) pour analyse intelligente

## Utilisateurs
- Profs / animateurs de groupe
- Petits groupes (2-5 personnes)
- Usage éducatif informel

## Non-objectifs (v1)
- Pas de comptes utilisateurs
- Pas d'historique persistant
- Pas de gros groupes (>10)
- Pas d'audio/lecture automatique
