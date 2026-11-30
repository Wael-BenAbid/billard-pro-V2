# Frontend Billard Pro

React 19 + Vite + TypeScript + Tailwind CSS (compilé localement, l'application fonctionne sans internet).

## Développement

Prérequis : Node.js 22+ et le backend Django lancé sur `http://localhost:8000`.

```bash
npm install --legacy-peer-deps
npm run dev
```

L'application est servie sur <https://localhost:3000>. Les appels `/api` sont redirigés vers Django
par le proxy Vite (voir `vite.config.ts`), comme le fait nginx dans Docker.

## Production

`npm run build` produit `dist/`, servi par nginx dans l'image Docker (voir le `Dockerfile` à la racine).
