use laravel::auth::{Access, policy};
use laravel::model::{BelongsToMany, HasMany, model};
use laravel::time::Timestamp;

use crate::models::{Project, User, WorkspaceMember};

#[model]
pub struct Workspace {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub description: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to_many]
    pub members: BelongsToMany<User, WorkspaceMember>,

    #[has_many]
    pub projects: HasMany<Project>,
}

pub struct WorkspacePolicy;

#[policy]
impl WorkspacePolicy {
    pub async fn view(user: &User, workspace: &Workspace) -> laravel::Result<Access> {
        let membership = user.workspaces().joined().find(workspace.id).await?;

        match membership {
            Some(_) => Ok(Access::allow()),
            None => Ok(Access::deny("You are not a member of this workspace.")),
        }
    }

    pub async fn update(user: &User, workspace: &Workspace) -> laravel::Result<Access> {
        let membership = user.workspaces().joined().find(workspace.id).await?;

        match membership {
            Some(member) if member.join.role == "owner" => Ok(Access::allow()),
            Some(_) => Ok(Access::deny("Only workspace owners can update this workspace.")),
            None => Ok(Access::deny("You are not a member of this workspace.")),
        }
    }

    pub async fn manage_members(user: &User, workspace: &Workspace) -> laravel::Result<Access> {
        let membership = user.workspaces().joined().find(workspace.id).await?;

        match membership {
            Some(member) if member.join.role == "owner" => Ok(Access::allow()),
            Some(_) => Ok(Access::deny("Only workspace owners can manage members.")),
            None => Ok(Access::deny("You are not a member of this workspace.")),
        }
    }
}
