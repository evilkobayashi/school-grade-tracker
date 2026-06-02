# school-grade-tracker

Sistema de controle de notas para escolas públicas e privadas — lançamento de notas por bimestre, médias automáticas e relatórios de desempenho.

## Problema real

Professores de escolas públicas ainda usam planilhas Excel desorganizadas ou sistemas lentos e pagos para lançar notas. Este projeto oferece uma alternativa leve, offline-first.

## Stack

- Next.js 14 + TypeScript
- Prisma ORM + SQLite
- REST API

## Funcionalidades

- Cadastro de alunos por turma
- Lançamento de notas por bimestre e tipo (prova, trabalho, recuperação)
- Cálculo automático de média
- Identificação de alunos em risco de reprovação

## Instalação

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

## API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET/POST | /api/students | Alunos |
| GET/POST | /api/grades | Notas |
