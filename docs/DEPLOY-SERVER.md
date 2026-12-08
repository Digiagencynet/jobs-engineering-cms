# Deploy Strapi (CMS) to a server

Guide for a self-hosted server (VPS) with Ubuntu 22.04 / 24.04. The Astro website has its own
guide: `jobs-engineering/docs/DEPLOY-SERVER.md`. **Deploy the CMS first, then the website.**

> Status: written 2026-12-08 from the configuration in the repo. **Never run on a server.**
> The only tested step is restoring the database dump (into a local MySQL 8.0).

Replace `cms.example.com` with the real domain.

## 1. Server requirements

| | Minimum |
|---|---|
| CPU / RAM / disk | 2 vCPU, 4 GB RAM, 20 GB (with 2 GB RAM, swap is required) |
| OS | Ubuntu 22.04 or 24.04 LTS |
| Domain | `cms.example.com` points (A record) to the server IP |

## 2. What to install

| Software | Version | Purpose |
|---|---|---|
| Git | distro default | get the code |
| Node.js + npm | latest **22.x** (npm comes with it) | run Strapi and Astro |
| MySQL | **8.0 or newer** (not MariaDB: the dump uses `utf8mb4_0900_ai_ci`) | database |
| PM2 | latest | keep processes running |
| Nginx | distro default | reverse proxy |
| Certbot | distro default | HTTPS certificate |
| build-essential | distro default | compile native modules if needed |

Docker is **not required** on the server (locally it is only used for MySQL).

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl build-essential nginx mysql-server certbot python3-certbot-nginx ufw

curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2

node -v && npm -v && mysql --version
```

Firewall (ports 1337 and 3306 stay **closed**):

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

Swap, when there is less than 4 GB RAM:

```bash
sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 3. Database

```bash
sudo mysql
```

```sql
CREATE DATABASE jobs_strapi CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'jobs'@'localhost' IDENTIFIED BY 'USE_A_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON jobs_strapi.* TO 'jobs'@'localhost';
FLUSH PRIVILEGES;
```

## 4. Get the code

Both repos must sit **side by side with exactly these names** (the CMS scripts read
`../jobs-engineering`). The repos are private, so the server needs GitHub access (deploy key or
`gh auth login`).

```bash
sudo mkdir -p /var/www/jobs-en && sudo chown $USER:$USER /var/www/jobs-en
cd /var/www/jobs-en
git clone https://github.com/Digiagencynet/jobs-engineering.git
git clone https://github.com/Digiagencynet/jobs-engineering-cms.git
cd jobs-engineering-cms
```

## 5. Proxy settings (once, on a development computer)

`config/server.ts` has no settings yet for running behind Nginx + HTTPS. Without them the admin
login usually fails (`Cannot send secure cookie over unencrypted connection`). Add these two lines
inside `config` in `config/server.ts`, then commit and merge:

```ts
  url: env('PUBLIC_URL', ''),
  proxy: { koa: env.bool('IS_PROXIED', false) },
```

Nothing changes locally because both variables are empty.

## 6. The `.env` file

```bash
cp .env.example .env
nano .env
chmod 600 .env
```

```ini
HOST=127.0.0.1
PORT=1337
PUBLIC_URL=https://cms.example.com
IS_PROXIED=true

APP_KEYS="random1,random2,random3,random4"
API_TOKEN_SALT=random
ADMIN_JWT_SECRET=random
TRANSFER_TOKEN_SALT=random
JWT_SECRET=random
ENCRYPTION_KEY=random

DATABASE_CLIENT=mysql
DATABASE_HOST=127.0.0.1
DATABASE_PORT=3306
DATABASE_NAME=jobs_strapi
DATABASE_USERNAME=jobs
DATABASE_PASSWORD=USE_A_STRONG_PASSWORD
```

Generate the random values (one each, never reuse):

```bash
node -e "console.log(require('crypto').randomBytes(24).toString('base64'))"
```

`DATABASE_CLIENT=mysql` is required. Without it Strapi starts with an empty SQLite database.

## 7. Load the database and images

Content is **not in Git**. Use a backup from the development computer
(`jobs-en/backup-<date>/`): `jobs-db.sql`, `jobs-uploads.tar.gz`, `SHA256SUMS.txt`.

> **Restoring overwrites the whole database.** If the client already edits content on the server, do
> not restore; back up the server database first and discuss it with the team.

From the development computer:

```bash
scp -r backup-<date> user@SERVER_IP:/home/user/
```

On the server:

```bash
cd ~/backup-<date> && sha256sum -c SHA256SUMS.txt
mysql -u jobs -p jobs_strapi < jobs-db.sql
tar -xzf jobs-uploads.tar.gz -C /var/www/jobs-en/jobs-engineering-cms/public/
```

After loading a backup there is no need to run the `seed-*` or `update-*` scripts.

The backup contains the **local admin accounts** and their passwords. Once Strapi is up, change the
passwords, delete unused accounts and recreate any API token. Keep the backup files somewhere safe
and delete the copy on the server when done.

## 8. Build and run

```bash
cd /var/www/jobs-en/jobs-engineering-cms
npm ci                                   # do not use --omit=dev (TypeScript is needed)
NODE_ENV=production npm run build
NODE_ENV=production pm2 start npm --name jobs-cms -- run start
pm2 save
pm2 startup                              # run the command it prints

pm2 logs jobs-cms --lines 50
curl -I http://127.0.0.1:1337/admin
```

## 9. Nginx and HTTPS

`/etc/nginx/sites-available/jobs-cms`:

```nginx
server {
    listen 80;
    server_name cms.example.com;
    client_max_body_size 50M;

    # Browsers may cache images. Strapi file names contain a hash; when a file is changed with
    # "replace media" the address stays the same, so the change shows after the cache expires (7 days).
    location /uploads/ {
        proxy_pass http://127.0.0.1:1337;
        proxy_set_header Host $host;
        proxy_hide_header Cache-Control;
        add_header Cache-Control "public, max-age=604800";
    }

    location / {
        proxy_pass http://127.0.0.1:1337;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/jobs-cms /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d cms.example.com
```

## 10. Checks after deployment

- [ ] `https://cms.example.com/admin` opens and login works
- [ ] Images show in the Media Library
- [ ] Home, About, Service, Page and Sub-service have content (ID and EN locales)
- [ ] The public API is readable without a token (that is how the website reads it): open
      `https://cms.example.com/api/pages` and make sure it returns data, not 403
- [ ] Admin passwords have been changed

## 11. Updating after new code

```bash
cd /var/www/jobs-en
# 1. back up first (section 12)
git -C jobs-engineering pull
cd jobs-engineering-cms
git pull
npm ci
NODE_ENV=production npm run build
pm2 restart jobs-cms
```

If text in the website JSON changed and has to go into Strapi, see the script table in
`CONTRIBUTING.md` section 4. **Those scripts overwrite admin edits.** They write directly to the
database set in this folder's `.env`.

## 12. Regular backups on the server

Store the credentials in `~/.my.cnf` (then `chmod 600 ~/.my.cnf`):

```ini
[mysqldump]
user=jobs
password=USE_A_STRONG_PASSWORD
```

`~/backup-jobs.sh`:

```bash
#!/bin/bash
set -e
umask 077
d=~/backups; mkdir -p "$d"; t=$(date +%F)
mysqldump --no-tablespaces --single-transaction jobs_strapi | gzip > "$d/db-$t.sql.gz"
tar -czf "$d/uploads-$t.tar.gz" -C /var/www/jobs-en/jobs-engineering-cms/public uploads
find "$d" -type f -mtime +14 -delete
```

```bash
chmod +x ~/backup-jobs.sh
crontab -e      # add:  0 2 * * * /home/USER/backup-jobs.sh
```

Also copy the backups off the server.

## 13. Troubleshooting

| Symptom | Check |
|---|---|
| `502 Bad Gateway` | `pm2 status`, `pm2 logs jobs-cms` |
| Admin login fails / secure cookie error | section 5, `IS_PROXIED=true`, `X-Forwarded-Proto` header |
| Empty admin asking to create an account | wrong `DATABASE_*`, or the backup was not restored |
| Images return 404 | `public/uploads/` was not extracted |
| Build is killed (`Killed` / heap out of memory) | add swap (section 2) |
| Upload fails with `413` | `client_max_body_size` in Nginx |
