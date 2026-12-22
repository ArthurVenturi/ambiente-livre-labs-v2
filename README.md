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
