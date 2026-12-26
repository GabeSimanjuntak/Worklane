use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Valid;

use crate::models::{Project, ProjectPolicy, User, Workspace, WorkspacePolicy};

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

// Display project listing
pub async fn index(Authenticated(user): Authenticated<User>, workspace: Workspace) -> laravel::Result<Page> {
    user.authorize(WorkspacePolicy::view, &workspace).await?;

    let projects = workspace.projects().order_by(Project::created_at.desc()).get().await?;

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
    user.authorize(WorkspacePolicy::view, &workspace).await?;

    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    let project = Project::query()
        .with(Project::created_by)
        .find_or_fail(project.id)
        .await?;

    let can_edit = user.can(ProjectPolicy::update, &project).await?;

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

    create!(Project {
        name: &input.name,
        slug: &input.slug,
        description: input.description.clone(),
        status: "planning",
        workspace: &workspace,
        created_by: &user,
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
