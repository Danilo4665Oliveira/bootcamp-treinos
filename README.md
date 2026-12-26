# Bootcamp Treinos API

API do FIT.AI (Fastify 5 + Prisma 7 + PostgreSQL + better-auth). Requer Node 24 e pnpm 10.30.

## Rodando localmente

```bash
cp .env.example .env          # ajuste BETTER_AUTH_SECRET
docker-compose up -d          # PostgreSQL 16 na porta 5432
pnpm install
pnpm exec prisma migrate dev  # aplica as migrations e gera o client em src/generated/prisma
pnpm dev                      # http://localhost:8080 (PORT do .env; padrão 8081)
```

Banco já existente (criado antes das migrations, por exemplo com `prisma db push`): marque a migration inicial como aplicada antes do `migrate dev`, senão o Prisma acusa drift e pede para resetar o banco:

```bash
pnpm exec prisma migrate resolve --applied 20261226144930_init
pnpm exec prisma migrate dev
```

Documentação: Scalar em `/docs`, OpenAPI em `/swagger.json`.

Use `PORT=8080` ao rodar junto com o app Expo (o Metro usa a 8081).

## Autenticação

better-auth em `/api/auth/*` (`sign-up/email`, `sign-in/email`, `get-session`, `sign-out`). As rotas protegidas leem a sessão pelo cookie `better-auth.session_token`; sem sessão respondem `401 { error, code: "UNAUTHORIZED" }`.

`BETTER_AUTH_TRUSTED_ORIGINS` (separada por vírgula) adiciona origens confiáveis, por exemplo a URL que o app usa como `Origin` no sign-out.

## Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/home/:date` | Dados da home |
| GET / PUT | `/me` | Dados físicos do usuário |
| GET / PUT | `/me/hr-profile` | Perfil de FC (idade, FCmax, FC de repouso) |
| GET | `/stats` | Estatísticas de treino |
| GET / POST | `/workout-plans` | Listar / criar planos de treino |
| GET | `/workout-plans/:workoutPlanId` | Plano com os dias |
| GET | `/workout-plans/:workoutPlanId/days/:workoutDayId` | Dia com exercícios e sessões |
| POST | `/workout-plans/:workoutPlanId/days/:workoutDayId/sessions` | Iniciar sessão de treino |
| PATCH | `/workout-plans/:workoutPlanId/days/:workoutDayId/sessions/:sessionId` | Concluir sessão de treino |
| POST | `/ai` | Chat com IA |
| GET / POST | `/runs` | Listar / salvar corridas |
| GET / DELETE | `/runs/:runSessionId` | Detalhe (com trajeto) / apagar corrida |

O formato das corridas e do perfil de FC é o mesmo do app (`RunSessionSummary`/`StoredRun` e `HrProfile`); veja os schemas em `/docs`.
