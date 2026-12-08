# Deploy Strapi (CMS) ke server

Panduan untuk server sendiri (VPS) dengan Ubuntu 22.04 / 24.04. Website Astro punya panduan
terpisah: `jobs-engineering/docs/DEPLOY-SERVER.md`. **Deploy CMS dulu, baru website.**

> Status: ditulis 2026-12-08 dari konfigurasi di repo. **Belum pernah dijalankan di server.**
> Yang sudah dites hanya restore dump database (di MySQL 8.0 lokal).

Ganti `cms.example.com` dengan domain asli.

## 1. Kebutuhan server

| | Minimum |
|---|---|
| CPU / RAM / disk | 2 vCPU, 4 GB RAM, 20 GB (kalau RAM 2 GB, wajib tambah swap) |
| OS | Ubuntu 22.04 atau 24.04 LTS |
| Domain | `cms.example.com` mengarah (A record) ke IP server |

## 2. Yang harus di-install

| Software | Versi | Fungsi |
|---|---|---|
| Git | bawaan | ambil kode |
| Node.js + npm | **22.x** terbaru (npm ikut terpasang) | menjalankan Strapi dan Astro |
| MySQL | **8.0 ke atas** (bukan MariaDB: dump memakai `utf8mb4_0900_ai_ci`) | database |
| PM2 | terbaru | menjaga proses tetap jalan |
| Nginx | bawaan | reverse proxy |
| Certbot | bawaan | sertifikat HTTPS |
| build-essential | bawaan | compile modul native bila perlu |

Docker **tidak wajib** di server (di lokal hanya dipakai untuk MySQL).

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl build-essential nginx mysql-server certbot python3-certbot-nginx ufw

curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2

node -v && npm -v && mysql --version
```

Firewall (port 1337 dan 3306 **tidak** dibuka):

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

Swap, kalau RAM kurang dari 4 GB:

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
CREATE USER 'jobs'@'localhost' IDENTIFIED BY 'GANTI_PASSWORD_KUAT';
GRANT ALL PRIVILEGES ON jobs_strapi.* TO 'jobs'@'localhost';
FLUSH PRIVILEGES;
```

## 4. Ambil kode

Kedua repo harus **bersebelahan dengan nama persis ini** (script CMS membaca
`../jobs-engineering`). Repo private, jadi server butuh akses GitHub (deploy key atau `gh auth login`).

```bash
sudo mkdir -p /var/www/jobs-en && sudo chown $USER:$USER /var/www/jobs-en
cd /var/www/jobs-en
git clone https://github.com/Digiagencynet/jobs-engineering.git
git clone https://github.com/Digiagencynet/jobs-engineering-cms.git
cd jobs-engineering-cms
```

## 5. Setting proxy (sekali saja, di komputer dev)

`config/server.ts` belum punya setting untuk berjalan di belakang Nginx + HTTPS. Tanpa ini, login
admin biasanya gagal (`Cannot send secure cookie over unencrypted connection`). Tambahkan dua baris
ini di dalam `config` pada `config/server.ts`, lalu commit dan merge:

```ts
  url: env('PUBLIC_URL', ''),
  proxy: { koa: env.bool('IS_PROXIED', false) },
```

Di lokal tidak berubah apa-apa karena kedua variabel kosong.

## 6. File `.env`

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

APP_KEYS="acak1,acak2,acak3,acak4"
API_TOKEN_SALT=acak
ADMIN_JWT_SECRET=acak
TRANSFER_TOKEN_SALT=acak
JWT_SECRET=acak
ENCRYPTION_KEY=acak

DATABASE_CLIENT=mysql
DATABASE_HOST=127.0.0.1
DATABASE_PORT=3306
DATABASE_NAME=jobs_strapi
DATABASE_USERNAME=jobs
DATABASE_PASSWORD=GANTI_PASSWORD_KUAT
```

Buat nilai acak (satu per satu, jangan pakai ulang):

```bash
node -e "console.log(require('crypto').randomBytes(24).toString('base64'))"
```

`DATABASE_CLIENT=mysql` wajib. Tanpa itu Strapi jalan dengan SQLite kosong.

## 7. Isi database dan gambar

Konten **tidak ada di Git**. Pakai backup dari komputer dev (`jobs-en/backup-YYYY-MM-DD/`):
`jobs-db.sql`, `jobs-uploads.tar.gz`, `SHA256SUMS.txt`.

> **Restore menimpa seluruh isi database.** Kalau server sudah dipakai client untuk mengedit
> konten, jangan restore; backup dulu database server dan bicarakan dengan tim.

Dari komputer dev:

```bash
scp -r backup-YYYY-MM-DD user@IP_SERVER:/home/user/
```

Di server:

```bash
cd ~/backup-YYYY-MM-DD && sha256sum -c SHA256SUMS.txt
mysql -u jobs -p jobs_strapi < jobs-db.sql
tar -xzf jobs-uploads.tar.gz -C /var/www/jobs-en/jobs-engineering-cms/public/
```

Setelah dari backup, tidak perlu menjalankan script `seed-*` atau `update-*`.

Backup membawa **akun admin lokal** beserta passwordnya. Setelah Strapi hidup, segera ganti
password, hapus akun yang tidak dipakai, dan buat ulang API token bila ada. Simpan file backup di
tempat aman dan hapus salinan di server setelah selesai.

## 8. Build dan jalankan

```bash
cd /var/www/jobs-en/jobs-engineering-cms
npm ci                                   # jangan pakai --omit=dev (TypeScript dibutuhkan)
NODE_ENV=production npm run build
NODE_ENV=production pm2 start npm --name jobs-cms -- run start
pm2 save
pm2 startup                              # jalankan perintah yang ditampilkan

pm2 logs jobs-cms --lines 50
curl -I http://127.0.0.1:1337/admin
```

## 9. Nginx dan HTTPS

`/etc/nginx/sites-available/jobs-cms`:

```nginx
server {
    listen 80;
    server_name cms.example.com;
    client_max_body_size 50M;

    # Gambar boleh di-cache browser. Nama file Strapi memakai hash; kalau file diganti lewat
    # "replace media" alamatnya tetap, jadi perubahan baru terlihat setelah cache habis (7 hari).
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

## 10. Cek setelah deploy

- [ ] `https://cms.example.com/admin` terbuka dan bisa login
- [ ] Gambar tampil di Media Library
- [ ] Home, About, Service, Page, Sub-service berisi konten (locale ID dan EN)
- [ ] API publik bisa dibaca tanpa token (website membacanya begitu): buka
      `https://cms.example.com/api/pages` dan pastikan ada data, bukan 403
- [ ] Password admin sudah diganti

## 11. Update setelah ada kode baru

```bash
cd /var/www/jobs-en
# 1. backup dulu (bagian 12)
git -C jobs-engineering pull
cd jobs-engineering-cms
git pull
npm ci
NODE_ENV=production npm run build
pm2 restart jobs-cms
```

Kalau teks di JSON website berubah dan perlu masuk ke Strapi, lihat tabel script di
`CONTRIBUTING.md` bagian 4. **Script tersebut menimpa editan admin.** Script menulis langsung ke
database yang ada di `.env` folder ini.

## 12. Backup rutin di server

Simpan kredensial di `~/.my.cnf` (lalu `chmod 600 ~/.my.cnf`):

```ini
[mysqldump]
user=jobs
password=GANTI_PASSWORD_KUAT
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
crontab -e      # tambahkan:  0 2 * * * /home/USER/backup-jobs.sh
```

Salin juga backup ke luar server.

## 13. Kalau ada masalah

| Gejala | Cek |
|---|---|
| `502 Bad Gateway` | `pm2 status`, `pm2 logs jobs-cms` |
| Login admin gagal / error secure cookie | bagian 5, `IS_PROXIED=true`, header `X-Forwarded-Proto` |
| Admin kosong, minta buat akun baru | `DATABASE_*` salah, atau backup belum di-restore |
| Gambar 404 | `public/uploads/` belum diekstrak |
| Build mati (`Killed` / heap out of memory) | tambah swap (bagian 2) |
| Upload gagal `413` | `client_max_body_size` di Nginx |
