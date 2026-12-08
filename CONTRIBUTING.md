# Setup and workflow — JOBS Engineering CMS (Strapi)

Clone this repository **next to** `jobs-engineering` (same parent folder, same names). The scripts
here read content from `../jobs-engineering`. See `CONTRIBUTING.md` in that repository for the
website and for the tools to install.

## 1. First run on a new computer

Start Docker Desktop, then in this folder:

```
npm install
docker volume create jobs-engineering-mysql-data
docker compose up -d
docker ps                      # wait until jobs-engineering-mysql is "healthy"
```

Copy `.env.example` to `.env`, then replace every `toBeModified` / `tobemodified` value with your
own random string. Generate one with:

```
node -e "console.log(require('crypto').randomBytes(24).toString('base64'))"
```

Keep `DATABASE_CLIENT=mysql`. Without it Strapi starts with an empty SQLite database.

## 2. Get the content

A new database is empty. The content is **not** in Git.

### Recommended: copy it from a computer that already has it

On the old computer (in the parent folder `jobs-en`):

```
docker exec jobs-engineering-mysql sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --no-tablespaces "$MYSQL_DATABASE"' > jobs-db.sql
```

Also copy the folder `jobs-engineering-cms/public/uploads/` (the images).

Run these dump and restore commands in Git Bash on Windows: PowerShell can change the file encoding.

On the new computer, after `docker compose up -d`:

```
docker exec -i jobs-engineering-mysql sh -c 'exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < jobs-db.sql
```

Put the `uploads` folder back in `public/uploads/`. Use the same `.env` secrets as the old computer
(send them privately, never through Git) if you want existing API tokens to keep working.

Never commit `jobs-db.sql`.

### Alternative: build it from the local files

This path has **not** been tested on an empty database. The `seed-*.js`, `enable-public-*.js`,
`update-*-figma.js` and `sync-pages.js` scripts in `scripts/` fill Strapi from the website's JSON
files. The website works without them, using its local files.

## 3. Start

```
npm run develop
```

Open http://localhost:1337/admin. On an empty database, create the first admin account there.

Stop the database with `docker compose stop`. The data stays in the Docker volume.

## 4. Update after pulling new code

```
git pull
npm install
```

If content types or fields changed, back up the database first, then run what applies:

| Changed | Command |
|---|---|
| Page and sub-service text | `node scripts/sync-pages.js pages` / `sub-services` |
| Project case studies | `node scripts/sync-pages.js project-details` |
| Insights page and articles | `node scripts/sync-pages.js pages insights`, then `node scripts/sync-pages.js articles` |
| Navbar menu | `node scripts/update-menu-dropdown.js` |
| New public content type | `node scripts/enable-public-pages.js` |
| Field labels | `node scripts/setup-editor-labels.js` |
| Empty SEO fields | `node scripts/fill-seo-meta.js` |

**Warning:** the sync and update scripts replace text that editors changed in the admin. Do not run
them on a server where the client edits content without checking first.

To install and run the CMS on your own server, see `docs/DEPLOY-SERVER.md` (Indonesian).

## 5. Make a change and open a pull request

Do not commit directly to `main`.

```
git switch main
git pull
git switch -c feat/short-name
# ...edit...
npx strapi ts:generate-types        # after changing content types or components
npm run build                       # must pass
git add <files>
git commit -m "feat(cms): describe the change"
git push -u origin feat/short-name
gh pr create --base main --fill
```

Do not commit `.env`, `*.sql` or uploaded files. Do not use `git push --force` on `main`.
