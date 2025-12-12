# Sistem Održavanja

Aplikacija za upravljanje održavanjem zgrada i firmi sa različitim nivoima pristupa.

## Struktura Projekta

```
sistem-odrzavanja/
├── backend/          # Laravel API
│   ├── app/
│   │   ├── Http/
│   │   │   └── Controllers/
│   │   │       └── Api/     # API kontroleri
│   │   └── Models/          # Eloquent modeli
│   ├── database/
│   │   └── migrations/       # Migracije baze podataka
│   └── routes/
│       └── api.php          # API rute
└── frontend/         # React aplikacija
    ├── src/
    │   ├── components/      # React komponente
    │   ├── pages/           # Stranice
    │   ├── services/        # API servisi
    │   └── utils/           # Pomoćne funkcije
    └── public/
```

## Funkcionalnosti

### Super Admin
- Kreiranje admin naloga
- Pregled svih firmi/zgrada
- Pregled svih admina

### Admin / Majstor / Upravnik
- Panel za upravljanje
- Pregled samo svojih firmi/zgrada
- Kreiranje naloga za zgrade/firme
- Editovanje podataka
- Pregled prijavljenih kvarova
- Kreiranje naloga popravke
- Praćenje broja poziva
- Statistika (potrošeni krediti, preostali budžet)
- Privremena deaktivacija naloga

### Korisnik firme/zgrade
- Prijava kvara
- Postavljanje prioriteta (hitno/nije hitno)
- Pregled statusa svojih prijava
- Limitirano na svoj paket/kredite

## Instalacija

### Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate

# Konfigurišite .env fajl sa podacima za bazu podataka
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=sistem_odrzavanja
# DB_USERNAME=root
# DB_PASSWORD=

php artisan migrate
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan serve
```

Backend će biti dostupan na `http://localhost:8000`

### Frontend (React)

```bash
cd frontend
npm install
cp .env.example .env
# Ažurirajte REACT_APP_API_URL ako je potrebno
npm start
```

Frontend će biti dostupan na `http://localhost:3000`

## Prvi koraci

1. Pokrenite seeder za super admin nalog:
   ```bash
   php artisan db:seed --class=SuperAdminSeeder
   ```
   Podrazumevani super admin:
   - Email: `admin@example.com`
   - Password: `password`

2. Prijavite se kao super admin
3. Kreirajte admin naloge kroz API ili direktno u bazi
4. Admini mogu kreirati kompanije i upravljati njima
5. Kreirajte korisničke naloge i dodelite im kompanije
6. Korisnici mogu prijavljivati kvarove

## Baza Podataka

### Tabele:
- `users` - korisnici (super_admin, admin, user)
- `companies` - firme/zgrade
- `repairs` - popravke/kvarovi
- `admin_company` - pivot tabela (admin-firma)

## API Endpoints

### Autentifikacija
- `POST /api/register` - Registracija
- `POST /api/login` - Prijava
- `POST /api/logout` - Odjava

### Kompanije (zahteva autentifikaciju)
- `GET /api/companies` - Lista kompanija
- `POST /api/companies` - Kreiranje kompanije
- `GET /api/companies/{id}` - Detalji kompanije
- `PUT /api/companies/{id}` - Ažuriranje kompanije
- `DELETE /api/companies/{id}` - Brisanje kompanije

### Popravke (zahteva autentifikaciju)
- `GET /api/repairs` - Lista popravki
- `POST /api/repairs` - Kreiranje popravke
- `GET /api/repairs/{id}` - Detalji popravke
- `PUT /api/repairs/{id}` - Ažuriranje popravke

### Statistika (zahteva autentifikaciju)
- `GET /api/statistics` - Statistika za admina
- `GET /api/statistics/company/{id}` - Statistika za kompaniju

## Bezbednost

- Laravel Sanctum za API autentifikaciju
- Role-based access control (RBAC)
- Validacija svih inputa
- CSRF zaštita
- SQL injection zaštita (Eloquent ORM)

## Tehnologije

- Backend: Laravel 12, PHP 8.2+
- Frontend: React 18
- Baza podataka: MySQL/PostgreSQL
- Autentifikacija: Laravel Sanctum

