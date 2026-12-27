use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, joined, update};
use laravel::prelude::*;
use laravel::validation::Valid;
use std::collections::HashSet;

use crate::models::{Project, ProjectMember, ProjectPolicy, TaskPolicy, User, Workspace, WorkspacePolicy};

#[laravel::input]
#[validate(authenticated)]
pub struct NewProject {
    #[validate(required, max_length(120))]
    name: String,

    #[transform(lowercase)]
    #[validate(required, alpha_dash, max_length(120))]
    slug: String,

    #[serde(default)]
    #[validate(max_length(2000))]
    description: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct EditProject {
    #[validate(required, max_length(120))]
    name: String,

    #[validate(max_length(2000))]
    description: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateProjectStatus {
    #[validate(required, max_length(20))]
    status: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct AddProjectMember {
    #[transform(lowercase)]
    #[validate(required, email, max_length(255))]
    email: String,
}

// Display project listing
pub async fn index(Authenticated(user): Authenticated<User>, workspace: Workspace) -> laravel::Result<Page> {
    let workspace_membership = user.workspaces().joined().find(workspace.id).await?;

    let Some(workspace_membership) = workspace_membership else {
        laravel::abort!(403, "You are not a member of this workspace.");
    };

    let mut projects = workspace.projects().order_by(Project::created_at.desc()).get().await?;

    // Workspace owners can see every project.
    // Other workspace members can only see assigned projects.
    if workspace_membership.join.role != "owner" {
        let member_projects = user.projects().get().await?;

        let project_ids: HashSet<u64> = member_projects.into_iter().map(|project| project.id).collect();

        projects.retain(|project| project_ids.contains(&project.id));
    }

    Ok(inertia::render(
        "projects/Index",
        props! {
            workspaceId => workspace.id,
            workspaceName => &workspace.name,
            projects,
        },
    ))
}

// Display project detail
pub async fn show(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
) -> laravel::Result<Page> {
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    user.authorize(ProjectPolicy::view, &project).await?;

    // Load project creator relationship
    let project = Project::query()
        .with(Project::created_by)
        .find_or_fail(project.id)
        .await?;

    let can_edit = user.can(ProjectPolicy::update, &project).await?;

    let can_create_task = user.can(TaskPolicy::create, &project).await?;

    Ok(inertia::render(
        "projects/Show",
        props! {
            workspaceId => workspace.id,
            workspaceName => &workspace.name,
            projectId => project.id,
            name => &project.name,
            slug => &project.slug,
            description => &project.description,
            status => &project.status,
            createdByName => &project.created_by.name,
            canEdit => can_edit,
            canCreateTask => can_create_task,
        },
    ))
}

// Display project creation page
pub async fn show_create(Authenticated(user): Authenticated<User>, workspace: Workspace) -> laravel::Result<Page> {
    user.authorize(WorkspacePolicy::view, &workspace).await?;

    Ok(inertia::render(
        "projects/Create",
        props! {
            workspaceId => workspace.id,
            workspaceName => &workspace.name,
        },
    ))
}

// Store a new project inside a workspace
pub async fn store(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    Valid(input): Valid<NewProject>,
) -> laravel::Result<Redirect> {
    user.authorize(WorkspacePolicy::view, &workspace).await?;

    let slug_exists = Project::query()
        .filter(Project::workspace_id.eq(workspace.id) & Project::slug.eq(input.slug.as_str()))
        .exists()
        .await?;

    if slug_exists {
        laravel::abort!(422, "A project with this slug already exists in this workspace.");
    }

    // Create project and assign its creator as project manager.
    db::transaction(async |_| {
        let project = create!(Project {
            name: &input.name,
            slug: &input.slug,
            description: input.description.clone(),
            status: "planning",
            workspace: &workspace,
            created_by: &user,
        })
        .await?;

        project
            .members()
            .attach((
                &user,
                joined!(ProjectMember {
                    role: "project_manager",
                }),
            ))
            .await?;

        Ok(())
    })
    .await?;

    Ok(Redirect::route(index, &workspace))
}

// Display project edit page
pub async fn show_edit(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
) -> laravel::Result<Page> {
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    user.authorize(ProjectPolicy::update, &project).await?;

    Ok(inertia::render(
        "projects/Edit",
        props! {
            workspaceId => workspace.id,
            workspaceName => &workspace.name,
            projectId => project.id,
            name => &project.name,
            slug => &project.slug,
            description => &project.description,
            status => &project.status,
        },
    ))
}

// Update project information
pub async fn update_project(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    mut project: Project,
    Valid(input): Valid<EditProject>,
) -> laravel::Result<Redirect> {
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    user.authorize(ProjectPolicy::update, &project).await?;

    let description = match input.description.trim() {
        "" => None,
        value => Some(value.to_owned()),
    };

    update!(project {
        name: input.name,
        description,
    })
    .await?;

    Ok(Redirect::route(show, (&workspace, &project)))
}

// Update project status
pub async fn update_status(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    mut project: Project,
    Valid(input): Valid<UpdateProjectStatus>,
) -> laravel::Result<Redirect> {
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    user.authorize(ProjectPolicy::update, &project).await?;

    match input.status.as_str() {
        "planning" | "active" | "on_hold" | "completed" => {}
        _ => {
            laravel::abort!(422, "Invalid project status.");
        }
    }

    update!(project { status: input.status }).await?;

    Ok(Redirect::back())
}

// Delete a project
pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
) -> laravel::Result<Redirect> {
    // Ensure the project belongs to the requested workspace
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    // Check whether the user is allowed to delete this project
    user.authorize(ProjectPolicy::delete, &project).await?;

    // Delete only the project record
    project.delete().await?;

    // Return to the workspace project listing
    Ok(Redirect::route(index, &workspace))
}

// Display project members
pub async fn members(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
) -> laravel::Result<Page> {
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    user.authorize(ProjectPolicy::view, &project).await?;

    let members = project
        .members()
        .joined()
        .query(|members| members.order_by(User::name))
        .get()
        .await?;

    let can_manage_members = user.can(ProjectPolicy::manage_members, &project).await?;

    Ok(inertia::render(
        "projects/Members",
        props! {
            workspaceId => workspace.id,
            workspaceName => &workspace.name,
            projectId => project.id,
            projectName => &project.name,
            members,
            canManageMembers => can_manage_members,
        },
    ))
}

// Add a workspace member to the project
pub async fn add_member(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
    Valid(input): Valid<AddProjectMember>,
) -> laravel::Result<Redirect> {
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    user.authorize(ProjectPolicy::manage_members, &project).await?;

    // Find the registered user by email
    let member = User::first_where(User::email.eq(input.email.as_str())).await?;

    let Some(member) = member else {
        laravel::abort!(404, "No registered user found with that email.");
    };

    // Ensure the user already belongs to this workspace
    let workspace_membership = member.workspaces().joined().find(workspace.id).await?;

    if workspace_membership.is_none() {
        laravel::abort!(
            422,
            "This user must be a member of the workspace before joining the project."
        );
    }

    // Prevent duplicate project membership
    let already_member = project.members().joined().find(member.id).await?.is_some();

    if already_member {
        laravel::abort!(422, "This user is already a member of this project.");
    }

    // Attach the user with the default project member role
    project
        .members()
        .attach((&member, joined!(ProjectMember { role: "member" })))
        .await?;

    Ok(Redirect::back())
}

pub async fn transfer_manager(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
    member: User,
) -> laravel::Result<Redirect> {
    // Ensure the project belongs to the requested workspace.
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    // Only the current project manager or workspace owner can transfer management.
    user.authorize(ProjectPolicy::manage_members, &project).await?;

    let members = project.members().joined().get().await?;

    // Make sure the target user is already a project member.
    let target_role = members
        .iter()
        .find(|project_member| project_member.id == member.id)
        .map(|project_member| project_member.join.role.as_str());

    match target_role {
        None => {
            laravel::abort!(404, "The selected user is not a member of this project.");
        }
        Some("project_manager") => {
            return Ok(Redirect::back());
        }
        Some("member") => {}
        Some(_) => {
            laravel::abort!(422, "Invalid project member role.");
        }
    }

    // Find the current project manager.
    let current_manager_id = members
        .iter()
        .find(|project_member| project_member.join.role == "project_manager")
        .map(|project_member| project_member.id);

    let Some(current_manager_id) = current_manager_id else {
        laravel::abort!(409, "This project does not have an assigned project manager.");
    };

    let current_manager = User::query().find_or_fail(current_manager_id).await?;

    // Transfer management atomically.
    db::transaction(async |_| {
        // Demote the current manager first to preserve the unique manager constraint.
        project
            .members()
            .update_join_row(&current_manager, joined!(ProjectMember { role: "member" }))
            .await?;

        // Promote the selected project member.
        project
            .members()
            .update_join_row(
                &member,
                joined!(ProjectMember {
                    role: "project_manager",
                }),
            )
            .await?;

        Ok(())
    })
    .await?;

    Ok(Redirect::back())
}

pub async fn remove_member(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
    member: User,
) -> laravel::Result<Redirect> {
    // Ensure the project belongs to the requested workspace.
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    // Only the project manager or workspace owner can remove members.
    user.authorize(ProjectPolicy::manage_members, &project).await?;

    // Check whether the target user is a project member.
    let membership = project.members().joined().find(member.id).await?;

    let Some(membership) = membership else {
        laravel::abort!(404, "This user is not a member of this project.");
    };

    // The project manager must transfer management before leaving.
    if membership.join.role == "project_manager" {
        laravel::abort!(422, "Transfer project management before removing the current manager.");
    }

    // Detach only the project membership, not the user account.
    project.members().detach(&member).await?;

    Ok(Redirect::back())
}
