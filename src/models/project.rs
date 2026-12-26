use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{User, Workspace};

#[model]
pub struct Project {
    pub id: u64,

    pub workspace_id: u64,
    pub created_by_id: u64,

    pub name: String,
    pub slug: String,
    pub description: Option<String>,
    pub status: String,

    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub workspace: BelongsTo<Workspace>,

    #[belongs_to]
    pub created_by: BelongsTo<User>,
}

pub struct ProjectPolicy;

#[policy]
impl ProjectPolicy {
    pub async fn update(user: &User, project: &Project) -> laravel::Result<Access> {
        let membership = user.workspaces().joined().find(project.workspace_id).await?;

        match membership {
            Some(member) if member.join.role == "owner" || user.id == project.created_by_id => Ok(Access::allow()),
            Some(_) => Ok(Access::deny(
                "Only the workspace owner or project creator can edit this project.",
            )),
            None => Ok(Access::deny("You are not a member of this workspace.")),
        }
    }

    pub async fn delete(user: &User, project: &Project) -> laravel::Result<Access> {
        let membership = user.workspaces().joined().find(project.workspace_id).await?;

        match membership {
            Some(member) if member.join.role == "owner" || user.id == project.created_by_id => Ok(Access::allow()),
            Some(_) => Ok(Access::deny(
                "Only the workspace owner or project creator can delete this project.",
            )),
            None => Ok(Access::deny("You are not a member of this workspace.")),
        }
    }
}
