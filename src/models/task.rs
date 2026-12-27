use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;
use laravel::time::civil::Date;

use crate::models::{Project, User};

#[model]
pub struct Task {
    pub id: u64,

    pub project_id: u64,
    pub created_by_id: u64,
    pub assigned_to_id: Option<u64>,

    pub title: String,
    pub description: Option<String>,

    pub status: String,
    pub priority: String,

    pub due_date: Option<Date>,

    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,

    #[belongs_to]
    pub created_by: BelongsTo<User>,

    #[belongs_to]
    pub assigned_to: BelongsTo<Option<User>>,
}

pub struct TaskPolicy;

// Shared authorization helpers.
// Keep these outside #[policy] because every function
// inside #[policy] is treated as an authorization ability.
impl TaskPolicy {
    async fn is_workspace_owner(user: &User, project: &Project) -> laravel::Result<bool> {
        let membership = user.workspaces().joined().find(project.workspace_id).await?;

        Ok(matches!(
            membership,
            Some(member) if member.join.role == "owner"
        ))
    }

    async fn can_view_project(user: &User, project: &Project) -> laravel::Result<bool> {
        if Self::is_workspace_owner(user, project).await? {
            return Ok(true);
        }

        let membership = user.projects().joined().find(project.id).await?;

        Ok(membership.is_some())
    }

    async fn can_manage_project(user: &User, project: &Project) -> laravel::Result<bool> {
        if Self::is_workspace_owner(user, project).await? {
            return Ok(true);
        }

        let membership = user.projects().joined().find(project.id).await?;

        Ok(matches!(
            membership,
            Some(member) if member.join.role == "project_manager"
        ))
    }

    async fn load_task_project(task: &Task) -> laravel::Result<Project> {
        Project::query().find_or_fail(task.project_id).await
    }
}

#[policy]
impl TaskPolicy {
    // Check whether the user can view a task.
    pub async fn view(user: &User, task: &Task) -> laravel::Result<Access> {
        let project = Self::load_task_project(task).await?;

        if Self::can_view_project(user, &project).await? {
            Ok(Access::allow())
        } else {
            Ok(Access::deny_as_not_found())
        }
    }

    // Check whether the user can create tasks in a project.
    pub async fn create(user: &User, project: &Project) -> laravel::Result<Access> {
        if Self::can_view_project(user, project).await? {
            Ok(Access::allow())
        } else {
            Ok(Access::deny("You are not a member of this project."))
        }
    }

    // Check whether the user can edit task information.
    pub async fn update(user: &User, task: &Task) -> laravel::Result<Access> {
        let project = Self::load_task_project(task).await?;

        if !Self::can_view_project(user, &project).await? {
            return Ok(Access::deny_as_not_found());
        }

        let can_manage = Self::can_manage_project(user, &project).await?;

        if can_manage || task.created_by_id == user.id {
            Ok(Access::allow())
        } else {
            Ok(Access::deny(
                "Only the project manager or task creator can edit this task.",
            ))
        }
    }

    // Check whether the user can delete a task.
    pub async fn delete(user: &User, task: &Task) -> laravel::Result<Access> {
        let project = Self::load_task_project(task).await?;

        if !Self::can_view_project(user, &project).await? {
            return Ok(Access::deny_as_not_found());
        }

        let can_manage = Self::can_manage_project(user, &project).await?;

        if can_manage || task.created_by_id == user.id {
            Ok(Access::allow())
        } else {
            Ok(Access::deny(
                "Only the project manager or task creator can delete this task.",
            ))
        }
    }

    // Check whether the user can assign a task.
    pub async fn assign(user: &User, task: &Task) -> laravel::Result<Access> {
        let project = Self::load_task_project(task).await?;

        if !Self::can_view_project(user, &project).await? {
            return Ok(Access::deny_as_not_found());
        }

        if Self::can_manage_project(user, &project).await? {
            Ok(Access::allow())
        } else {
            Ok(Access::deny(
                "Only the project manager or workspace owner can assign tasks.",
            ))
        }
    }

    // Check whether the user can change task status.
    pub async fn update_status(user: &User, task: &Task) -> laravel::Result<Access> {
        let project = Self::load_task_project(task).await?;

        if !Self::can_view_project(user, &project).await? {
            return Ok(Access::deny_as_not_found());
        }

        let can_manage = Self::can_manage_project(user, &project).await?;

        let is_assignee = task.assigned_to_id == Some(user.id);
        let is_creator = task.created_by_id == user.id;

        if can_manage || is_assignee || is_creator {
            Ok(Access::allow())
        } else {
            Ok(Access::deny("You are not authorized to update this task status."))
        }
    }
}
