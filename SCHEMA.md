# **Humble Choice dataset schema (v1.0)**

The following is a self-contained schema reference suitable for pasting into future chat contexts or including in the project's `AGENTS.md` or `SCHEMA.md`. It reflects the actual structure of the five existing JSON files.

## **1. File organization**

- One directory per month, named `YYYY-MM`.
- One UTF-8 JSON file per Humble Choice month inside that directory, named `YYYY-MM.json`.
- Within each monthly directory, one media subdirectory per game.
- All local media paths are relative to the base project directory.
- Game directory names may be sanitized for filesystem compatibility. Always use the paths specified in the JSON rather than constructing them from game titles.
- Exclude demos, playtests, temporary subscriptions, and non-game products.

## **2. Top-level structure**

Each monthly JSON file contains one object conforming to the following structure.

The definitions below use TypeScript notation to describe valid JSON data types. A `?` indicates an optional property.

```typescript
interface MonthlyBundle {
    schema_version: string;       // "1.0"
    month: string;                // YYYY-MM
    retrieved_on: string;         // YYYY-MM-DD
    game_count: number;
    notes: string[];
    games: Game[];
}
```

## **3. Game structure**

```typescript
interface Game {
    name: string;
    edition: string | null;
    included_dlc: DLC[];
    steam_app_id: number | null;

    release: Release;
    credits: Credits;
    redemption: Redemption;
    pricing: Pricing;
    description: Description;

    genres: string[];
    steam_tags: string[];
    operating_systems: string[];

    compatibility: Compatibility;
    ratings: Ratings;
    playtime: Playtime;

    similar_games: string[];
    similar_games_source: string;

    media: Media;
    sources: Sources;
}
```

### **Downloadable content**

DLC included in a bundle is recorded under its parent game rather than as a separate game.

```typescript
interface DLC {
    name: string;
    storefront_url: string;
    regular_price_usd: number | null;
}
```

### **Release information**

```typescript
interface Release {
    pc_release_date: string | null;
    publication_year: number | null;
    original_publication_year: number | null;
    early_access: boolean | null;
}
```

- `pc_release_date`: Storefront-formatted release date, e.g. `"Jan 25, 2024"`.
- `publication_year`: Year of the PC release.
- `original_publication_year`: Year of the original release, potentially on another platform.
- `early_access`: Whether the game is currently in early access.

### **Credits**

```typescript
interface Credits {
    developers: string[];
    publishers: string[];
}
```

### **Redemption**

```typescript
interface Redemption {
    storefront: string;
    listing_url: string;
    steam_listing_url: string | null;
}
```

- `storefront`: Where the Humble Choice key is redeemed, e.g. `"Steam"` or `"Battle.net"`.
- `listing_url`: Listing on the redemption storefront.
- `steam_listing_url`: Corresponding Steam listing, even when Steam is not the redemption storefront.

### **Pricing**

```typescript
interface Pricing {
    currency: string;
    regular_base_game_price: number | null;
    current_base_game_price: number | null;
    source: string | null;
    included_content_regular_price: number | null;
}
```

Prices are numeric monetary amounts, not formatted strings.

- `currency`: ISO 4217 currency code, currently `"USD"`.
- `regular_base_game_price`: Undiscounted retail price.
- `current_base_game_price`: Price at the time of retrieval, including discounts.
- `included_content_regular_price`: Regular price of additional bundled content.

### **Description**

```typescript
interface Description {
    short: string | null;
    source: string | null;
    source_storefront: string | null;
    note: string | null;
}
```

Prefer the redemption storefront's short description. Record alternative sources and any substitutions.

### **Classification**

| Property               | Type       | Description                                     |
| ---------------------- | ---------- | ----------------------------------------------- |
| `genres`               | `string[]` | Broad storefront genre classifications          |
| `steam_tags`           | `string[]` | More granular gameplay and thematic tags        |
| `operating_systems`    | `string[]` | Supported native PC operating systems           |
| `similar_games`        | `string[]` | Comparable game titles                          |
| `similar_games_source` | `string`   | Method or source used to establish similarities |

Operating system identifiers:

- `"windows"`
- `"mac"`
- `"linux"`

## **4. Compatibility**

```typescript
interface Compatibility {
    steam_deck: {
        rating: string | null;
        source: string | null;
    };
    controller_support: string | null;
    features: string[];
}
```

### **Steam Deck ratings**

- `"Verified"`
- `"Playable"`
- `"Unsupported"`
- `"Unknown"`

Steam Deck compatibility describes the Steam edition, regardless of the redemption storefront.

`features` contains storefront feature labels, such as:

- Single-player
- Online Co-op
- Steam Achievements
- Steam Cloud
- Full controller support

## **5. Ratings and reviews**

```typescript
interface Ratings {
    metacritic: {
        score: number | null;
        platform: string | null;
        source: string | null;
        retrieved_via: string | null;
    };

    opencritic: {
        score: number | null;
        source: string | null;
    };

    steam: SteamRating;
}
```

```typescript
interface SteamRating {
    positive_percent: number | null;
    review_count: number | null;
    positive_count: number | null;
    negative_count: number | null;

    source: string | null;
    scope: string | null;

    review_count_source?: string;
    review_count_scope?: string;

    recent: {
        positive_percent: number | null;
        review_count: number | null;
        label: string | null;
        window_days: number;
        source: string | null;
        language_scope: string | null;
    };

    bundle_release_positive_percent: number | null;
    bundle_release_source: string | null;
}
```

### **Rating conventions**

| Field                      | Scale or unit    |
| -------------------------- | ---------------- |
| Metacritic score           | 0–100            |
| OpenCritic score           | 0–100            |
| Steam positive percentage  | 0–100            |
| Steam review count         | Integer          |
| Recent Steam rating window | Normally 30 days |

Steam rating labels include `"Overwhelmingly Positive"`, `"Very Positive"`, `"Mostly Positive"`, `"Mixed"`, and other standard Steam classifications.

The `bundle_release_positive_percent` field preserves the Steam rating reported when the Humble Choice lineup was announced, allowing comparison with subsequent ratings.

## **6. Playtime**

```typescript
interface Playtime {
    howlongtobeat: {
        main_story_hours: number | null;
        main_plus_extras_hours: number | null;
        completionist_hours: number | null;
        source: string | null;
        scope: string | null;
    };

    steam_median_minutes: number | null;
    steam_median_hours: number | null;
    steam_median_source: string | null;
    steam_median_scope: string | null;
}
```

| Field                    | Meaning                                   |
| ------------------------ | ----------------------------------------- |
| `main_story_hours`       | Time to complete the principal objectives |
| `main_plus_extras_hours` | Time including some optional content      |
| `completionist_hours`    | Time for comprehensive completion         |
| `steam_median_minutes`   | Median recorded Steam playtime in minutes |
| `steam_median_hours`     | The same median converted to hours        |

HowLongToBeat estimates describe completion times. SteamSpy median playtime describes actual accumulated playtime, including players who abandoned or have not completed the game. These metrics should not be treated as interchangeable.

## **7. Media**

```typescript
interface Media {
    directory: string;
    images: GameImage[];
    youtube_trailer: YouTubeTrailer | null;
    local_media_page: string | null;
    slideshow_fallback: boolean;
    storefront_media_verified: boolean;
    steam_trailers: SteamTrailer[];
}
```

### **Images**

```typescript
interface GameImage {
    path: string;
    source_url: string | null;
    type: string;
    source_storefront: string | null;
    note?: string;
}
```

Existing image types:

| Type                  | Description                               |
| --------------------- | ----------------------------------------- |
| `header_image`        | Primary promotional banner                |
| `capsule_image`       | Storefront promotional artwork            |
| `capsule_imagev5`     | Alternative storefront capsule dimensions |
| `gameplay_screenshot` | In-game screenshot                        |

Example media record:

```json
{
    "path": "2026-08/Example Game/screenshot_01.jpg",
    "source_url": "https://example.com/screenshot.jpg",
    "type": "gameplay_screenshot",
    "source_storefront": "Steam"
}
```

### **YouTube trailers**

```typescript
interface YouTubeTrailer {
    title: string;
    video_id: string;
    watch_url: string;
    embed_url: string;
    note?: string;
}
```

- `watch_url`: Standard YouTube viewing URL.
- `embed_url`: Embeddable YouTube player URL, typically using `youtube-nocookie.com`.
- `local_media_page`: Relative path to an HTML file containing the embedded trailer or fallback slideshow.

### **Steam trailers**

```typescript
interface SteamTrailer {
    title: string;
    thumbnail_url: string;
    stream_url: string;
}
```

Steam trailers are referenced through remote streaming URLs, typically HLS manifests (`.m3u8`), rather than downloaded video files.

### **Media fallback behavior**

- Prefer actual media from the redemption storefront.
- If unavailable, use authentic media from an alternative storefront for the same game.
- Record the substitution in `note` and `source_storefront`.
- Set `slideshow_fallback` to `true` when a fallback slideshow is created.
- `storefront_media_verified` indicates whether imagery from the redemption storefront was successfully obtained.
- Never present generated illustrative imagery as authentic gameplay screenshots.

## **8. Source attribution**

```typescript
interface Sources {
    lineup: string;
    steam_metadata: string | null;
}
```

- `lineup`: Source establishing the game's inclusion in the monthly bundle.
- `steam_metadata`: Steam metadata API URL.

Additional source URLs are recorded alongside individual data fields throughout the game object.

## **9. General data conventions**

These conventions should be maintained when extending or updating the dataset:

- Use JSON numbers for prices, ratings, durations, and counts.
- Represent missing or unverified scalar values as `null`, not `0`, `""`, or `"N/A"`.
- Use empty arrays when no list entries are available.
- Store percentages on a 0–100 scale.
- Store HowLongToBeat durations in decimal hours.
- Maintain source attribution and retrieval dates.
- Preserve exact property names for backward compatibility.
- Use relative paths for local media and absolute URLs for remote resources.
- Increment `schema_version` if making breaking structural changes.
- Do not invent missing values.

**Note:** This reference permits `null` for certain fields that happen to be populated in every existing record, so future monthly datasets can accommodate unavailable information without requiring a schema change.
