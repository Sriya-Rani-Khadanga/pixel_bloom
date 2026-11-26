# PixelBloom Architecture

## 1. System Overview

PixelBloom is a client-server web application:
- **Presentation Layer (`frontend/`):** Vanilla HTML5, CSS3, and modular JavaScript. Programmatic 16-bit pixel art is rendered on HTML5 Canvas via `pixel-renderer.js`. Client draft state is cached in `localStorage` (`state.js`) and synchronized with the backend via Fetch (`api.js`).
- **API & Business Layer (`backend/`):** Spring Boot 3.3.5 REST API following a strict layered pattern:
  - `controller`: Validates incoming DTOs (`@Valid`) and maps HTTP routes.
  - `service`: Enforces business rules (flower availability, server-side bouquet price calculation, immutability of already-gifted bouquets/cards, and `SecureRandom` gift code generation).
  - `mapper`: Translates JPA entities into response DTOs so internal database models are never exposed directly.
  - `exception`: `GlobalExceptionHandler` converts validation, not-found, bad-request, and conflict errors into structured `ApiErrorResponse` JSON.
- **Persistence Layer (`database/` & `repository/`):** MySQL 8.0 with Spring Data JPA / Hibernate.

---

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    FLOWERS ||--o{ BOUQUET_FLOWERS : "included in"
    BOUQUETS ||--o{ BOUQUET_FLOWERS : "contains"
    BOUQUETS ||--o| GIFTS : "wrapped in"
    GREETING_CARDS ||--o| GIFTS : "attached to"

    FLOWERS {
        bigint id PK
        varchar name UK
        varchar description
        varchar meaning
        varchar flower_type
        varchar color
        decimal price
        boolean available
    }
    BOUQUETS {
        bigint id PK
        varchar name
        varchar wrapping_style
        varchar ribbon_color
        boolean include_leaves
        boolean include_sparkles
        decimal total_price
        datetime created_at
    }
    BOUQUET_FLOWERS {
        bigint id PK
        bigint bouquet_id FK
        bigint flower_id FK
        int quantity
        double position_x
        double position_y
        double rotation
    }
    GREETING_CARDS {
        bigint id PK
        varchar recipient_name
        varchar sender_name
        varchar message
        varchar template
        varchar background_color
        varchar border_style
        varchar font_style
        varchar decorations
        datetime created_at
    }
    GIFTS {
        bigint id PK
        varchar unique_gift_code UK
        bigint bouquet_id FK
        bigint greeting_card_id FK
        datetime created_at
    }
```

---

## 3. Gift Creation & Unwrapping Flow

```mermaid
sequenceDiagram
    participant U as Sender Browser
    participant API as Spring Boot API
    participant DB as MySQL

    U->>API: GET /api/flowers
    API->>DB: Query available flowers
    DB-->>API: 8 seeded flowers
    API-->>U: 200 OK (FlowerDto[])

    U->>API: POST /api/bouquets
    API->>DB: Validate flowers & save Bouquet + BouquetFlowers
    API-->>U: 201 Created (BouquetResponse)

    U->>API: POST /api/cards
    API->>DB: Save GreetingCard
    API-->>U: 201 Created (GreetingCardResponse)

    U->>API: POST /api/gifts (bouquetId, greetingCardId)
    API->>API: Generate 16-char SecureRandom uniqueGiftCode
    API->>DB: Persist Gift
    API-->>U: 201 Created (giftCode, shareableUrl)

    Note over U,DB: Recipient opens /gift/{giftCode}
    U->>API: GET /api/gifts/{giftCode}
    API->>DB: Lookup Gift by uniqueGiftCode
    API-->>U: 200 OK (GiftResponse)
```

---

## 4. Security & Validation Controls

- **Input Validation:** Jakarta Bean Validation (`@NotBlank`, `@Size`, `@Min`, `@Max`, `@Pattern`) on all request DTOs.
- **Immutability After Gifting:** Once a `Bouquet` or `GreetingCard` is linked to a `Gift`, `PUT` and `DELETE` operations return `409 Conflict`, preventing anyone from altering an already-sent gift.
- **XSS Prevention:** User-generated names and messages are rendered via `.textContent` or escaped with `PixelState.escapeHtml()`. `eval()` is never used.
- **Credentials Hygiene:** Database credentials are injected via environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`).
