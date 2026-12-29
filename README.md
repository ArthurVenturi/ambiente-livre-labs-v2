# Nuxt Content Starter

Look at the [Nuxt Content documentation](https://content.nuxt.com) to learn more.

## Languages and content

Portuguese (Brazil) is the default language at `/`; English pages use the `/en` prefix.
On the root page, the preferred browser language is detected and saved in a locale
cookie. Missing translations fall back to Portuguese (Brazil). Visitors can change
the language with the locale selector in the footer. Keep the same
content structure and filenames in `content/pt-BR/` and `content/en/` so language
switches can stay on the corresponding page. Plugin documents belong in each locale's
`plugins/` directory, and talks belong in `talks/`.

## GitHub content webhook

Deploy the Nuxt server (static generation does not support this endpoint), then
configure a GitHub webhook on each plugin repository that should refresh its
catalog metadata:

- Payload URL: `https://<your-domain>/api/webhooks/github/github`
- Content type: `application/json`
- Events: `push` and `releases`
- Secret: a high-entropy value stored as `NUXT_WEBHOOK_GITHUB_SECRET_KEY`

Set `NUXT_WEBHOOK_GITHUB_TOKEN` to a fine-grained token with **Contents: read and
write** access to the catalog repository. The defaults target
`ambientelivre/ambiente-livre-labs-v2` on `development`; override them with
`NUXT_GITHUB_CONTENT_OWNER`, `NUXT_GITHUB_CONTENT_REPOSITORY`, and
`NUXT_GITHUB_CONTENT_BRANCH` when deploying elsewhere.

Each plugin Markdown file must declare its source repository in the
`repository` frontmatter field. On a push or published release, the webhook
fetches the repository, latest release, and contributors from the GitHub REST
API and commits refreshed `github` metadata to matching English and Portuguese
files. Updates are persisted through GitHub's Contents API, so they work on
hosted and serverless deployments and appear in Nuxt Content/Studio. Events from
the catalog repository itself are ignored to avoid webhook loops.
Run the mocked synchronization tests with `pnpm test:webhook`.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
