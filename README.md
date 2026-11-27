# PixelBloom

> **"A little bouquet, a lot of feelings."**

PixelBloom is a full-stack virtual pixel-art flower boutique and digital gifting platform. Users browse a cozy 16-bit flower shop, customize their own pixel-art bouquet on an interactive HTML5 Canvas, write a personalized greeting card, and generate a unique shareable gift link (`/gift/{giftCode}`) for someone special.

---

## 1. Project Overview

PixelBloom combines the charm of a retro cozy indie game with a full-stack Java Spring Boot + MySQL web application:
- **No external flower image dependencies:** Every flower, stem, leaf, wrapping cone, ribbon bow, and sparkle is rendered programmatically on an HTML5 Canvas using 16-bit pixel grids (`imageSmoothingEnabled = false`).
- **Real persistence:** Bouquets, flower placements, greeting cards, and unique gift codes are validated and persisted in MySQL via Spring Data JPA.
- **Account-free recipient unwrapping:** Recipients open their unique URL, unwrap an animated pixel-art envelope, and click individual flowers in the bouquet to read their meanings.

---

## 2. Features

- **Welcome & Animated Shop Scene:** Cozy pixel-art flower cottage, swaying garden, falling petals, and featured blooms.
- **Interactive Flower Catalogue:** 8 seeded flowers (Rose, Tulip, Sunflower, Daisy, Lily, Cherry Blossom, Lavender, Bluebell) with search, color filtering, flower discovery modal, and live basket pricing.
- **Bouquet Builder Studio:**
  - Drag-and-drop flower repositioning on Canvas
  - Stem tilt/rotation & quantity controls
  - 5 wrapping paper styles (`KRAFT`, `PASTEL_PINK`, `LAVENDER`, `CREAM`, `FLORAL`)
  - 5 ribbon colors (`PINK`, `RED`, `LAVENDER`, `SAGE_GREEN`, `GOLD`)
  - Greenery leaves & floating sparkles toggles
  - Special combination titles (e.g. *Dream Garden*, *Sunshine Bundle*, *Spring Whispers*)
  - Random Bouquet generator & Reset Arrangement
  - Export bouquet as PNG
- **Greeting Card Studio:** 6 templates, 5 pastel card backgrounds, 4 border styles, 3 typography styles, pixel charm decorations, and live preview with 500-character validation.
- **Gift Preview & Recipient Experience:** SecureRandom non-guessable gift codes, animated envelope unwrapping, interactive flower inspection, and friendly 404 handling for invalid gift codes.
- **Optional Chiptune Sound Effects:** Web Audio API chimes with a persistent mute toggle (never autoplays).

---

## 3. Technology Stack

- **Backend:** Java 17+, Spring Boot 3.3.5 (Spring Web, Spring Data JPA, Jakarta Validation), Maven
- **Database:** MySQL 8.0 (with H2 in-memory database for automated tests)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, HTML5 Canvas API, Fetch API, Web Audio API
- **Testing:** JUnit 5, Mockito, Spring Boot Test (`MockMvc`)

---

## 4. Architecture

The backend follows a clean layered architecture (`controller` -> `service` -> `repository` -> `model`) with strict DTO boundaries (`dto` + `mapper`) and centralized error handling (`GlobalExceptionHandler`). Spring Boot also serves the `frontend/` static assets and forwards `/gift/{giftCode}` to `pages/gift.html`.

See [docs/architecture.md](docs/architecture.md) for the full system architecture and entity relationship details.

---

## 5. Repository Structure

```text
PixelBloom/
├── README.md
├── .gitignore
├── .env.example
├── docker-compose.yml
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/pixelbloom/
│       │   │   ├── PixelBloomApplication.java
│       │   │   ├── config/
│       │   │   ├── controller/
│       │   │   ├── dto/
│       │   │   ├── exception/
│       │   │   ├── mapper/
│       │   │   ├── model/
│       │   │   ├── repository/
│       │   │   └── service/
│       │   └── resources/
│       │       ├── application.properties
│       │       └── data.sql
│       └── test/
│           ├── java/com/pixelbloom/
│           └── resources/
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   ├── api.js
│   │   ├── builder.js
│   │   ├── card.js
│   │   ├── effects.js
│   │   ├── gift.js
│   │   ├── landing.js
│   │   ├── pixel-renderer.js
│   │   ├── preview.js
│   │   ├── shop.js
│   │   ├── sound.js
│   │   └── state.js
│   └── pages/
│       ├── builder.html
│       ├── card.html
│       ├── gift.html
│       ├── preview.html
│       └── shop.html
├── database/
│   └── schema.sql
└── docs/
    └── architecture.md
```

---

## 6. Prerequisites

- **Java Development Kit (JDK):** Java 17 or newer LTS
- **Maven:** Apache Maven 3.9+
- **MySQL:** MySQL 8.0+ (or Docker Desktop to run `docker-compose.yml`)

---

## 7. Java Installation Requirements

Verify your Java version:
```bash
java -version
```
Ensure `JAVA_HOME` points to JDK 17+ (e.g., Eclipse Temurin 17).

---

## 8. MySQL Setup

### Option A: Using Docker Compose
```bash
cp .env.example .env
docker compose up -d
```

### Option B: Local MySQL 8.0
1. Start your MySQL server.
2. Run the schema and seed scripts:
```sql
SOURCE database/schema.sql;
SOURCE backend/src/main/resources/data.sql;
```
3. Create a dedicated database user (recommended):
```sql
CREATE USER 'pixelbloom_user'@'localhost' IDENTIFIED BY 'your_strong_password';
GRANT ALL PRIVILEGES ON pixelbloom.* TO 'pixelbloom_user'@'localhost';
FLUSH PRIVILEGES;
```
*(Note: On startup, `FlowerCatalogSeeder` also automatically seeds the 8 flowers if the `flowers` table is empty.)*

---

## 9. Environment Configuration

Copy `.env.example` to `.env` and set your credentials. Never commit `.env` to Git.

**Windows PowerShell:**
```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/pixelbloom?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = "pixelbloom_user"
$env:DB_PASSWORD = "your_strong_password"
$env:SERVER_PORT = "8080"
$env:APP_BASE_URL = "http://localhost:8080"
```

**Linux / macOS:**
```bash
export DB_URL="jdbc:mysql://localhost:3306/pixelbloom?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="pixelbloom_user"
export DB_PASSWORD="your_strong_password"
export SERVER_PORT="8080"
export APP_BASE_URL="http://localhost:8080"
```

---

## 10. Backend Startup Instructions

**Windows PowerShell:**
```powershell
cd PixelBloom\backend
mvn spring-boot:run
```

**Linux / macOS:**
```bash
cd PixelBloom/backend
mvn spring-boot:run
```

The backend starts on `http://localhost:8080`.

---

## 11. Frontend Access Instructions

Spring Boot serves the `frontend/` directory directly:
- **Landing Page:** `http://localhost:8080/`
- **Flower Shop:** `http://localhost:8080/pages/shop.html`
- **Bouquet Builder:** `http://localhost:8080/pages/builder.html`
- **Greeting Card Studio:** `http://localhost:8080/pages/card.html`
- **Gift Preview:** `http://localhost:8080/pages/preview.html`
- **Recipient Gift Page:** `http://localhost:8080/gift/{giftCode}`

---

## 12. API Documentation

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/flowers` | List available flowers (optional `?search=` query) |
| `GET` | `/api/flowers/{id}` | Get a single flower by ID |
| `POST` | `/api/bouquets` | Create and price a custom bouquet |
| `GET` | `/api/bouquets/{id}` | Retrieve a saved bouquet |
| `PUT` | `/api/bouquets/{id}` | Update an unsent bouquet |
| `DELETE` | `/api/bouquets/{id}` | Delete an unsent bouquet |
| `POST` | `/api/cards` | Create a greeting card |
| `GET` | `/api/cards/{id}` | Retrieve a greeting card |
| `PUT` | `/api/cards/{id}` | Update an unsent greeting card |
| `POST` | `/api/gifts` | Persist gift & generate unique `giftCode` + `shareableUrl` |
| `GET` | `/api/gifts/{giftCode}` | Retrieve public gift experience for recipient |

---

## 13. Testing Instructions

Run the JUnit 5, Mockito, and Spring Boot `MockMvc` test suite (uses an isolated H2 in-memory database):

**Windows PowerShell:**
```powershell
cd PixelBloom\backend
mvn test
```

**Linux / macOS:**
```bash
cd PixelBloom/backend
mvn test
```

---

## 14. Screenshots

- **Landing Page:** Animated pixel-art flower cottage, swaying blooms, and How It Works cards.
- **Flower Shop:** 8 pixel-art flower cards with search, color filter, discovery modal, and live basket.
- **Bouquet Studio:** Interactive Canvas with drag-and-drop positioning, wrapping/ribbon selectors, and PNG export.
- **Greeting Card Studio:** Live customizable card preview with pixel charms.
- **Recipient Experience:** Animated envelope unwrapping and clickable flower meanings.

---

## 15. Render Deployment (Docker)

PixelBloom is ready to deploy as a Render **Web Service** using the repository-root `Dockerfile`. The image builds the Spring Boot JAR and copies the existing `frontend/` directory into the JAR's `classpath:/static/` resources, so the UI and API are served by the same service.

Set these Render environment variables:

| Variable | Value |
| --- | --- |
| `DB_URL` | JDBC URL for a reachable MySQL 8.0 database, for example `jdbc:mysql://HOST:3306/pixelbloom?useSSL=true&serverTimezone=UTC` |
| `DB_USERNAME` | MySQL application username |
| `DB_PASSWORD` | MySQL application password (mark as secret) |
| `APP_BASE_URL` | The public Render URL, for example `https://your-service.onrender.com` |
| `CORS_ALLOWED_ORIGINS` | The same public URL (only needed when the frontend is served elsewhere) |

Do not set `PORT`; Render supplies it automatically. The application reads `PORT` first, then falls back to `SERVER_PORT` or `8080` for local development. Do not use `docker-compose.yml` on Render: it is a local MySQL setup only, and Render's free web service does not provide a managed MySQL database. Provision a MySQL-compatible database separately, run `database/schema.sql` and `backend/src/main/resources/data.sql` once, and use its credentials as Render secrets.

## 16. Future Enhancements

- User accounts & personal bouquet history
- Seasonal limited-edition pixel flowers (e.g., Autumn Dahlia, Winter Poinsettia)
- Custom voice note or melody attachment on greeting cards
- Multi-language support and printable PDF keepsake cards
