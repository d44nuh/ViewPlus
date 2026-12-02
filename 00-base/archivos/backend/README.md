# ViewPlus — Backend

API REST del sistema de venta de boletos de cine ViewPlus.

**Stack:** Node.js 22 · Express 5 · TypeScript · Sequelize + MySQL/MariaDB · Vitest

## Arranque

```bash
cd backend
npm install
copy .env.example .env      # Windows (Linux/Mac: cp .env.example .env)
npm run dev                 # http://localhost:3000/api/health
```

## Flujo de trabajo

- `main`: versión entregable · `develop`: integración
- Una rama por historia: `feature/us-0X-<nombre>` → Pull Request a `develop`
- El CI (GitHub Actions) compila y corre las pruebas en cada PR
