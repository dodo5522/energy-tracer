use super::errors::GenerationError;
use chrono::{DateTime, Utc};
use layer_domain::entity::{MeasurementEntity, MeasurementFetchingOptionEntity};

/// 発電状況を記録するためのリポジトリインターフェース
#[async_trait::async_trait]
pub trait MeasurementRepositoryTrait<
    Tx,
    DataBodyEntity = MeasurementEntity,
    FetchingOptionEntity = MeasurementFetchingOptionEntity,
>
{
    /// 発電状況を記録する
    ///
    /// # Arguments
    /// * `tx` - データベーストランザクション
    /// * `measurements` - 新規登録する発電状況
    /// # Returns
    /// * `Result<(), GenerationRepositoryError>` - 成功時は空タプルを返し、失敗時はエラーを返す
    async fn add(&self, tx: &Tx, measurements: Vec<DataBodyEntity>) -> Result<(), GenerationError>;

    /// 発電状況を取得する
    ///
    /// # Arguments
    /// * `tx` - データベーストランザクション
    /// * `from` - 取得開始日時
    /// * `to` - 取得開始日時
    /// * `option` - 取得対象オプション設定
    /// # Returns
    /// * `Result<Vec<HistoryEntity>, GenerationRepositoryError>` - 成功時は発電状況のエンティティを返し、失敗時はエラーを返す
    async fn fetch(
        &self,
        tx: &Tx,
        from: DateTime<Utc>,
        to: DateTime<Utc>,
        option: Option<FetchingOptionEntity>,
    ) -> Result<Vec<DataBodyEntity>, GenerationError>;

    /// 発電状況を削除する
    ///
    /// # Arguments
    /// * `tx` - データベーストランザクション
    /// * `id` - 削除する発電状況のID
    /// # Returns
    /// * `Result<(), GenerationRepositoryError>` - 成功時は空のタプルを返し、失敗時はエラーを返す
    async fn delete(&self, tx: &Tx, id: i64) -> Result<(), GenerationError>;
}
