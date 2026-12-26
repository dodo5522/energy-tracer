# infra Crate

## Running Entity Generator CLI

- Generate entity files from database schema
  ```sh
  sea-orm-cli generate entity -o crates/infra/src/models \
      -u postgresql://migrator:password@localhost:5432/energy \
      -s generation
  ```

## DynamoDB テーブル設計案

計測投稿のトークン照合、系列と単位の検証、計測値の保存は DynamoDB で完結する。閲覧や管理では PostgreSQL から設備・システム・ラベル・単位の情報を取得する。

```mermaid
erDiagram
    AUTH_USER["Better Auth ユーザー"] {
        string id PK
    }
    EQUIPMENT["PostgreSQL · equipment"] {
        string id PK
        string address
        string geolocation
    }
    SYSTEMS["PostgreSQL · systems"] {
        string id PK
        string equipment_id FK
        string name
    }
    LABELS["PostgreSQL · labels"] {
        string id PK
        string system_id FK
        string name
    }
    UNITS["PostgreSQL · units"] {
        string id PK
        string symbol
    }
    API_TOKENS["DynamoDB · ApiTokens"] {
        string token_hash PK "パーティションキー"
        string user_id
        string equipment_id
        datetime created_at
        datetime expires_at
        datetime revoked_at
    }
    ALLOWED_UNITS["DynamoDB · AllowedUnits"] {
        string series_key PK "パーティションキー"
        string_set allowed_unit_ids
    }
    MEASUREMENTS["DynamoDB · Measurements"] {
        string series_key PK "パーティションキー"
        datetime measured_at PK "ソートキー"
        number value
        string unit_id
    }

    EQUIPMENT ||..o{ SYSTEMS : "外部キー"
    SYSTEMS ||..o{ LABELS : "外部キー"
    AUTH_USER ||..o{ API_TOKENS : "user_id で参照"
    EQUIPMENT ||..o{ API_TOKENS : "equipment_id で参照"
    LABELS ||..o| ALLOWED_UNITS : "系列ごとの許可設定"
    LABELS ||..o{ MEASUREMENTS : "系列ごとの計測値"
    UNITS }o..o{ ALLOWED_UNITS : "allowed_unit_ids で参照"
    UNITS ||..o{ MEASUREMENTS : "unit_id で参照"
```

- `AllowedUnits` と `Measurements` の `series_key` は `EQ={equipment_id}#SYS={system_id}#LBL={label_id}`。DynamoDB と PostgreSQL の間の線は、アプリが ID でたどる論理的な参照を表す。
- `ApiTokens` の PK はトークン文字列の SHA-256 ハッシュ。元のトークンは発行時に一度だけ渡し、バックエンドには永続化しない。投稿時はハッシュで照合し、有効期限と失効状態を確認して設備 ID を特定する。
- `AllowedUnits` で系列の存在と投稿された `unit_id` を確認する。検証に通った値と `unit_id` は換算せずに `Measurements` へ保存する。グラフでは単位 ID が異なる点を別の線として表示する。
