# HDFilms

Production-oriented movie & series platform foundation for Armenian, Russian and English audiences.

## Stack
- Next.js App Router + TypeScript
- PostgreSQL planned for production data
- Server-side metadata, sitemap and robots support
- Modular catalog/domain layer

## Local development
1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SITE_URL`.
4. Run `npm install` and `npm run dev`.

## Current foundation
- Cinematic responsive homepage
- Movies and series catalogs
- SEO-ready detail routes
- Search across title, year, country and genres
- Genre/country/year navigation
- Dynamic robots and sitemap
- Environment-based configuration

## Next production phases
1. PostgreSQL schema + Prisma data layer.
2. Secure admin authentication and role authorization.
3. Movie/series/season/episode CRUD.
4. External metadata import and image handling.
5. Real video player sources: MP4/HLS/iframe.
6. Armenian/Russian/English content and hreflang.
7. People, taxonomy, recommendations and advanced filtering.
8. Full SEO metadata/JSON-LD, redirects and sitemap expansion.
9. Security hardening, caching, rate limits and automated tests.
10. Production deployment and backup documentation.

No secrets belong in Git. Use environment variables for API keys, database credentials and session secrets.