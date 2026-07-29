# Teysa Cotizaciones

Sistema de cotizaciones para Ventas, Ingeniería y Compras.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Prisma + Neon (PostgreSQL)
- Auth por rol con cookie JWT

## Usuarios

| Usuario  | Contraseña | Rol     |
|----------|------------|---------|
| ventas   | 1234       | Ventas (diseños + materiales) |
| compras  | 1234       | Compras (cotizaciones) |

## Setup

1. Copia `.env.example` a `.env` y pega tu `DATABASE_URL` de Neon.
2. Instala dependencias:

```bash
npm install
```

3. Crea el esquema y los usuarios:

```bash
npx prisma migrate dev --name init
npm run db:seed
```

4. Arranca en local:

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Flujos

- **Ventas**: cliente + proyecto; diseños uno por uno; listado de proyectos/cotizaciones con filtros
- **Compras**: pendientes primero; clic en partida para editar 1–3 proveedores (precio y notas)


Cada registro guarda la fecha del día en que se captura.
