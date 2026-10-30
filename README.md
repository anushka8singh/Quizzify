# Quizify

Quizify is a beginner-friendly college project for quiz-based learning and practice.

## Prerequisites

- JDK 17 (the backend compiler target is Java 17; Java 27 has not been validated)
- Maven 3.9+
- Node.js 20.19+ or 22.12+
- npm 9 or newer
- PostgreSQL running locally

## Windows PowerShell setup

Spring Boot does not load `backend/.env` automatically. Set backend variables in the PowerShell session that will run Maven; `.env.example` documents the variable names. This helper prompts for passwords without echoing them, and the generated JWT secret is temporary to this terminal session:

```powershell
function Set-QuizifySecret([string]$Name, [string]$Prompt) {
    $value = Read-Host $Prompt -AsSecureString
    $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($value)
    try {
        Set-Item -Path "Env:$Name" -Value [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    }
    finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    }
}

$env:DB_URL = 'jdbc:postgresql://localhost:5432/quizify'
$env:DB_USERNAME = 'quizify'
Set-QuizifySecret 'DB_PASSWORD' 'PostgreSQL password'
$env:SERVER_PORT = '8080'
$randomBytes = New-Object byte[] 32
$randomGenerator = [Security.Cryptography.RandomNumberGenerator]::Create()
try { $randomGenerator.GetBytes($randomBytes) } finally { $randomGenerator.Dispose() }
$env:JWT_SECRET = [Convert]::ToBase64String($randomBytes)
$env:JWT_EXPIRATION_MS = '900000'
$env:APP_ADMIN_EMAIL = Read-Host 'Admin email (leave blank to skip bootstrap)'
if (-not [string]::IsNullOrWhiteSpace($env:APP_ADMIN_EMAIL)) {
    Set-QuizifySecret 'APP_ADMIN_PASSWORD' 'Choose a unique admin password'
}
```

The JWT implementation uses the UTF-8 bytes of the configured value as an HMAC key and requires at least 32 bytes. The generated Base64 text meets that minimum. If you do not want the initial admin bootstrap, leave `APP_ADMIN_EMAIL` empty and do not set `APP_ADMIN_PASSWORD`.

The local database and role must already exist. A database owner also needs the required schema and table privileges. This repository does not currently include a baseline schema initializer: Hibernate uses `ddl-auto: validate`, and the Phase 6 SQL file only alters/backfills existing `users` and `quiz_attempts` tables. Do not run that Phase 6 script against an empty database; supply/apply the project's baseline schema first.

The frontend may use its Vite environment file:

```powershell
Copy-Item .\frontend\.env.example .\frontend\.env
```

Vite reads `VITE_API_BASE_URL` from that file. Its current default is `http://localhost:8080/api`.

## Backend

From the project root, use the Maven 3.9.9 distribution currently present in `tools` (no machine-wide Maven installation is needed):

```powershell
Set-Location .\backend
..\tools\apache-maven-3.9.9\bin\mvn.cmd test
..\tools\apache-maven-3.9.9\bin\mvn.cmd spring-boot:run
```

Set `JAVA_HOME` to an installed JDK 17 and add its `bin` directory to `Path` before running Maven. Confirm with `java -version`.

## Frontend

```powershell
Set-Location .\frontend
npm ci
npm run dev
```

The app creates the configured admin only if no matching user exists. Use a unique password; the bootstrap does not re-create or re-promote an existing account.

## Health check

- Backend: `http://localhost:8080/api/health`
- Frontend: `http://localhost:5173`

## Daily streaks and dashboard

Daily activity dates use UTC, based on the completed attempt's submission timestamp. Multiple completions on one UTC calendar date count as one streak day. A later completion extends the streak only when it is on the next consecutive date; a gap resets the current streak on the next completion. The current streak is not reset simply by viewing the dashboard.

Before starting a Phase 6 build against an existing PostgreSQL database, apply the schema update and historical-data backfill once:

```powershell
psql -U quizify -d quizify -f .\backend\src\main\resources\db\manual\phase6_user_streaks.sql
```

Run the script only after the baseline tables exist. If using another database name or connection, connect `psql` to that configured database instead. The script adds the streak columns and derives existing streak values from completed attempts without replacing rows that already have a last activity date. Spring Boot uses `ddl-auto: validate`, so these columns must exist before startup.

The authenticated `GET /api/users/me/stats` response includes completed-attempt totals, average and best percentages, streak values, last activity date, active dates from the last seven UTC calendar days, and up to five recent completed attempts.
