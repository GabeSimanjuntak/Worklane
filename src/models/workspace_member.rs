use laravel::model::join_row;
use laravel::time::Timestamp;

#[join_row(table = "workspace_members")]
pub struct WorkspaceMember {
    pub role: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
