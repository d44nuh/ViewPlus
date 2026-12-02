# 00-base — Líder del repo

**Rama:** `feature/setup-proyecto` (sale de `develop`)  
**Pull Request:** `Setup del proyecto backend` → `develop`

## Pasos

Primero crea el repositorio vacío en GitHub (sin README) y agrega al equipo como colaboradores. Luego:

```bash
git clone https://github.com/<usuario>/ViewPlus.git
cd ViewPlus
git commit --allow-empty -m "chore: initial commit"
git push -u origin main
git checkout -b develop
git push -u origin develop
git checkout -b feature/setup-proyecto
```

En GitHub, en Settings → Branches, protege `main` y `develop`: Pull Request obligatorio y el check del CI en verde.

Copia el contenido de la carpeta `archivos/` encima de tu copia del repositorio, respetando las carpetas (reemplaza los archivos que ya existan).
Luego, **en `backend/`**:

```bash
npm install
npm run build
npm test
```

Si todo pasa, regresa a la raíz del repositorio (`cd ..`) y haz los commits en este orden (los archivos `package-lock.json` que cambie `npm install` van en el commit que modifica `package.json`):

### Commit 1
```bash
git add .gitattributes README.md backend/.env.example backend/.gitignore backend/README.md backend/package.json backend/tsconfig.json backend/package-lock.json
git commit -m "chore: inicializa proyecto backend con TypeScript y Express"
```

### Commit 2
```bash
git add backend/.env.test backend/src/config/database.ts backend/src/config/env.ts backend/src/config/initDb.ts
git commit -m "feat(config): conexión a MySQL con Sequelize y variables de entorno"
```

### Commit 3
```bash
git add backend/src/app.ts backend/src/controllers/health.controller.ts backend/src/middlewares/validate.middleware.ts backend/src/models/index.ts backend/src/routes/health.routes.ts backend/src/routes/index.ts backend/src/server.ts backend/src/services/http.error.ts backend/src/validators/id.validator.ts
git commit -m "feat: app base con health check y manejo central de errores"
```

### Commit 4
```bash
git add backend/tests/integration/app.routes.test.ts backend/vitest.config.mts backend/vitest.e2e.config.mts
git commit -m "test: configura Vitest y prueba de la app base"
```

### Commit 5
```bash
git add .github/workflows/backend-ci.yml
git commit -m "ci: workflow de GitHub Actions para el backend"
```

## Subir y abrir el Pull Request

```bash
git push -u origin feature/setup-proyecto
```

En GitHub: **New pull request** → base `develop` ← `feature/setup-proyecto`.

- **Título:** Setup del proyecto backend
- **Descripción:** Estructura base: Express + TypeScript, conexión a MySQL con Sequelize, health check, manejo de errores, Vitest y CI.
- **Revisor:** otro integrante del equipo; espera a que el CI salga en verde antes de hacer merge.

## Archivos de este PR

| Archivo | Cambio |
| --- | --- |
| `.gitattributes` | nuevo |
| `.github/workflows/backend-ci.yml` | nuevo |
| `README.md` | nuevo |
| `backend/.env.example` | nuevo |
| `backend/.env.test` | nuevo |
| `backend/.gitignore` | nuevo |
| `backend/README.md` | nuevo |
| `backend/package.json` | nuevo |
| `backend/src/app.ts` | nuevo |
| `backend/src/config/database.ts` | nuevo |
| `backend/src/config/env.ts` | nuevo |
| `backend/src/config/initDb.ts` | nuevo |
| `backend/src/controllers/health.controller.ts` | nuevo |
| `backend/src/middlewares/validate.middleware.ts` | nuevo |
| `backend/src/models/index.ts` | nuevo |
| `backend/src/routes/health.routes.ts` | nuevo |
| `backend/src/routes/index.ts` | nuevo |
| `backend/src/server.ts` | nuevo |
| `backend/src/services/http.error.ts` | nuevo |
| `backend/src/validators/id.validator.ts` | nuevo |
| `backend/tests/integration/app.routes.test.ts` | nuevo |
| `backend/tsconfig.json` | nuevo |
| `backend/vitest.config.mts` | nuevo |
| `backend/vitest.e2e.config.mts` | nuevo |
