use laravel::model::join_row;
use laravel::time::Timestamp;

#[join_row(table = "project_members")]
pub struct ProjectMember {
    pub role: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
