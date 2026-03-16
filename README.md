# BookStore - Huong dan cai dat va chay

Tai lieu nay huong dan cai dat va chay du an BookStore (Laravel 12 + Inertia + React + Vite) tren Windows.

## 1) Yeu cau

- Node.js 18+ (khuyen nghi 20+)
- npm 9+
- PHP 8.2+ (XAMPP)

Kiem tra nhanh:

node -v
npm -v
C:\xampp\php\php.exe -v

Ghi chu:

- Neu may ban chua co php/composer trong PATH thi van chay duoc bang duong dan day du nhu huong dan ben duoi.

## 2) Cai dat dependencies

Mo terminal tai thu muc du an:

cd C:\xampp\htdocs\BookStore

Cai Node packages:

npm install

Cai PHP packages (Composer local da co san trong project):

C:\xampp\php\php.exe composer.phar install

## 3) Cau hinh moi truong

Project da co file .env. Neu can tao lai:

copy .env.example .env

Tao APP_KEY:

C:\xampp\php\php.exe artisan key:generate --force

DB mac dinh dang dung SQLite:

- File DB: database/database.sqlite
- Trong .env: DB_CONNECTION=sqlite

## 4) Migrate va seed du lieu

Chay migrate:

C:\xampp\php\php.exe artisan migrate --force

Chay seed:

C:\xampp\php\php.exe artisan db:seed --force

## 5) Chay du an local

Can mo 2 terminal:

Terminal 1 (Laravel server):

C:\xampp\php\php.exe artisan serve --host=127.0.0.1 --port=8000

Terminal 2 (Vite dev server):

npm run dev

URL truy cap:

- Trang checkout test: http://127.0.0.1:8000/test-checkout
- Trang goc: http://127.0.0.1:8000

## 6) Build production assets

npm run build

Sau khi build thanh cong, file se nam trong public/build.

## 7) Cac route quan trong

- GET /test-checkout
- POST /test-checkout
- GET /checkout
- POST /checkout
- GET /orders/thankyou/{order}

## 8) Loi thuong gap

### 8.1 Loi php khong duoc nhan dien

Trieu chung:

- php : The term 'php' is not recognized...

Xu ly nhanh:

- Dung duong dan day du C:\xampp\php\php.exe thay cho lenh php.

### 8.2 Loi composer khong chay

Neu composer global loi, dung composer local:

C:\xampp\php\php.exe composer.phar install

### 8.3 Port Vite bi chiem

Chay port khac:

npx vite --port 5174

Va mo dung URL ma Vite in ra trong terminal.

### 8.4 Vite 404 khi mo localhost:517x

Day la URL cua frontend dev server, khong phai URL backend Laravel.

- Neu muon vao trang app qua backend: mo http://127.0.0.1:8000/test-checkout
- Dam bao ca 2 process dang chay: artisan serve va npm run dev

## 9) Cau truc chinh

- app/Http/Controllers/CheckoutController.php
- app/Services/CheckoutService.php
- app/Http/Requests/CheckoutRequest.php
- resources/js/Pages/CheckoutPage.tsx
- resources/js/Pages/ThankYou.tsx
- resources/js/app.tsx
- resources/views/app.blade.php
- routes/web.php
- database/migrations
