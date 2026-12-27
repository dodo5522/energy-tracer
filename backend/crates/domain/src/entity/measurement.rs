use crate::value_object::Unit;
use chrono::{DateTime, Utc};

/// 発電計測情報エンティティ
#[derive(Debug, Clone, PartialEq)]
pub struct NewMeasurementEntity {
    /// 物理量の値
    pub value: f32,
    /// 物理量単位ID
    pub unit_id: i16,
    /// 設備ID
    pub equipment_id: i64,
    /// 発電サブシステムID
    pub system_id: i16,
    /// 発電状況ラベルID
    pub label_id: i16,
    /// 発電状況の計測日時
    pub measured_at: DateTime<Utc>,
}

/// 発電計測情報取得オプションエンティティ
#[derive(Debug, Clone, PartialEq)]
pub struct NewMeasurementFetchingOptionEntity {
    /// 設備ID
    pub equipment_id: i64,
    /// 発電サブシステムID
    pub system_id: i16,
    /// 発電状況ラベルID
    pub label_id: i16,
}

/// 発電計測情報エンティティ
#[derive(Debug, Clone, PartialEq)]
pub struct MeasurementEntity {
    /// 物理量の値
    pub value: f32,
    /// 物理量の単位(e.g. V, A, Wh, ...)
    pub unit: Unit,
    /// 発電サブシステムの種類(e.g. 太陽光, 風力, ...)
    pub system: String,
    /// 発電状況のラベル(e.g. バッテリ電圧, パネル出力電流, 風車回転数, ...)
    pub label: String,
    /// 発電状況の計測日時
    pub measured_at: DateTime<Utc>,
}

/// 発電計測情報取得オプションエンティティ
#[derive(Debug, Clone, PartialEq)]
pub struct MeasurementFetchingOptionEntity {
    /// 発電サブシステム
    pub system: String,
    /// 発電状況ラベル
    pub labels: Vec<String>,
}
