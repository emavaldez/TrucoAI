# TrucoAI — para agentes

Truco argentino web (Vite + TypeScript) contra IA. Capas: `src/engine` (reglas, puro) → `src/ai` (políticas sobre
`Observation`) → `src/app` (GameController) → `src/ui`. `npm run lint`, `npm run typecheck` y `npm test` verifican la
arquitectura (motor puro, capas, imports `.js`, sin `any`, dependencias de runtime): si algo falla, el mensaje dice qué
regla rompiste.

- Cada regla nueva lleva un test que la nombra; un bug con ID de la auditoría lleva el ID en el título del test:
  `it('[ENG-04] …')`.
- Código en inglés; textos visibles en español rioplatense.
- Antes de `npm run test:partidas` (E2E), una vez: `npx playwright install chromium`.
