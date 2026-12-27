use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, BelongsToMany, HasMany, model};
use laravel::time::Timestamp;

use crate::models::{ProjectMember, Task, User, Workspace};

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

    #[belongs_to_many]
    pub members: BelongsToMany<User, ProjectMember>,

    #[has_many]
    pub tasks: HasMany<Task>,
}

pub struct ProjectPolicy;

// Shared authorization logic for project management
impl ProjectPolicy {
    async fn manage_access(user: &User, project: &Project) -> laravel::Result<Access> {
        let workspace_membership = user.workspaces().joined().find(project.workspace_id).await?;

        match workspace_membership {
            Some(member) if member.join.role == "owner" => {
                return Ok(Access::allow());
            }
            Some(_) => {}
            None => {
                return Ok(Access::deny("You are not a member of this workspace."));
            }
        }

        let project_membership = user.projects().joined().find(project.id).await?;

        match project_membership {
            Some(member) if member.join.role == "project_manager" => Ok(Access::allow()),
            Some(_) => Ok(Access::deny(
                "Only the project manager or workspace owner can perform this action.",
            )),
            None => Ok(Access::deny("You are not a member of this project.")),
        }
    }
}

#[policy]
impl ProjectPolicy {
    // Allow workspace owners and assigned project members to view a project.
    pub async fn view(user: &User, project: &Project) -> laravel::Result<Access> {
        let workspace_membership = user.workspaces().joined().find(project.workspace_id).await?;

        match workspace_membership {
            Some(member) if member.join.role == "owner" => {
                return Ok(Access::allow());
            }
            Some(_) => {}
            None => {
                return Ok(Access::deny("You are not a member of this workspace."));
            }
        }

        let project_membership = user.projects().joined().find(project.id).await?;

        match project_membership {
            Some(_) => Ok(Access::allow()),
            None => Ok(Access::deny("You are not a member of this project.")),
        }
    }

    // Update project information and status.
    pub async fn update(user: &User, project: &Project) -> laravel::Result<Access> {
        Self::manage_access(user, project).await
    }

    // Delete project.
    pub async fn delete(user: &User, project: &Project) -> laravel::Result<Access> {
        Self::manage_access(user, project).await
    }

    // Manage project members.
    pub async fn manage_members(user: &User, project: &Project) -> laravel::Result<Access> {
        Self::manage_access(user, project).await
    }
}
