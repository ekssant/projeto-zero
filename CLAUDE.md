# CLAUDE.md

Este arquivo orienta o Claude Code (claude.ai/code) no trabalho com o código deste repositório.

@AGENTS.md

## Comandos

```bash
npm run dev     # servidor de desenvolvimento em http://localhost:3000
npm run build   # build de produção, inclui a checagem de tipos
npm start       # serve o build de produção
npm run lint    # ESLint (um arquivo só: npx eslint src/caminho/arquivo.tsx)
```

Não há framework nem script de testes. Valide as mudanças com lint, build e a conferência das rotas afetadas em um servidor rodando. O `package.json` exige Node 24.x (usado no deploy da Vercel, que acontece a cada push na `main`).

## O projeto

Site institucional e educativo do **Núcleo Equilibra**, consultório de psicologia e psicopedagogia no Rio de Janeiro. Todos os textos da interface e o conteúdo são em português brasileiro. Não há banco de dados, autenticação nem API; o formulário de contato apenas monta um link de WhatsApp.

O `RELATORIO_TESTES.md` é um registro histórico anterior à mudança de marca (o site se chamava "Aprender em Foco"). Onde ele divergir do código, siga o código.

## Arquitetura

**Duas fontes de dados do site:**

- `src/lib/site.ts`: dados do negócio (nome, URL, WhatsApp, Instagram, links de navegação, equipe, serviços, etapas). Altere ali, não nos componentes. Alguns textos ainda os repetem literalmente (links do rodapé, JSON-LD e metadata em `src/app/layout.tsx`, assuntos do formulário de contato, número do CVV).
- `src/content/`: dados editoriais. `disorders.ts`, `interventions.ts`, `glossary.ts` e `references.ts` são arrays tipados, validados na importação pelos schemas Zod de `schemas.ts`, então dado inválido quebra o build. Os registros citam fontes pelo `id` de `references.ts`; nada verifica se esses ids existem.

**Artigos** são os arquivos `src/content/articles/*.mdx`, mas não são compilados como MDX: `src/lib/content.ts` os lê com `gray-matter` e renderiza com `marked`, então JSX dentro de um artigo não funciona. As dependências `@next/mdx` e `@mdx-js/*` não são usadas. Campos ausentes no frontmatter recebem valores padrão, e o nome do arquivo vira o slug. `src/content/articles.ts` apenas reexporta `lib/content.ts`.

**Conteúdo novo exige registro manual:**

- Um transtorno novo precisa também do slug no `generateStaticParams` de `src/app/transtornos/[slug]/page.tsx`, que é fixo no código.
- Uma rota estática nova precisa de entrada em `src/app/sitemap.ts`.
- A busca (`src/app/busca/page.tsx`) filtra cada coleção separadamente, então uma coleção nova deve ser incluída ali.

**Renderização:** o `next.config.ts` ativa `cacheComponents` e `partialPrefetching`, que mudam o funcionamento do cache e dos dados da requisição. `params` e `searchParams` são promises, e uma página que lê `searchParams` precisa fazer isso dentro de `<Suspense>` (veja `src/app/busca/page.tsx`). Leia a documentação do Next indicada no `AGENTS.md` antes de mexer em carregamento de dados ou cache. O Tailwind 4 roda pelo loader `@tailwindcss/turbopack` configurado nesse arquivo (não há configuração de PostCSS nem do Tailwind).

**Estilo:** os design tokens ficam no bloco `@theme` de `src/app/globals.css`, junto com as classes `container-page`, `section-y` e `eyebrow`. O site usa somente tema claro, de propósito (`color-scheme: light`); não adicione modo escuro. Os componentes base no estilo shadcn ficam em `src/components/ui/`.

## Regras de conteúdo

O site trata de saúde e educação de crianças, então estas são exigências, não preferências de estilo:

- Nunca invente referências, DOIs ou resultados de pesquisa. Deixe `doi`/`url` nulos quando não for possível verificar.
- Sem autodiagnóstico, pontuação clínica ou promessa terapêutica.
- Mantenha a avaliação psicopedagógica distinta do diagnóstico médico ou psicológico.
- TDAH é um transtorno do neurodesenvolvimento, não um transtorno específico de aprendizagem.
- Não colete nem armazene dados clínicos (LGPD). Mantenha o aviso de crise com o CVV 188.
- O número de telefone não é exibido de propósito; direcione ao WhatsApp com `whatsappLink()`.
