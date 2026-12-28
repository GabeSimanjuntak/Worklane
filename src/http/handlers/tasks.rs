use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Valid;

use crate::http::handlers::projects;
use crate::models::{Project, ProjectPolicy, Task, TaskPolicy, User, Workspace};

#[laravel::input]
#[validate(authenticated)]
pub struct NewTask {
    #[validate(required, max_length(180))]
    title: String,

    #[serde(default)]
    #[validate(max_length(5000))]
    description: Option<String>,

    #[serde(default)]
    assigned_to_id: Option<u64>,

    #[serde(default)]
    #[validate(date)]
    due_date: Option<laravel::time::civil::Date>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct EditTask {
    #[validate(required, max_length(180))]
    title: String,

    #[serde(default)]
    #[validate(max_length(5000))]
    description: Option<String>,

    #[serde(default)]
    assigned_to_id: Option<u64>,

    #[serde(default)]
    #[validate(date)]
    due_date: Option<laravel::time::civil::Date>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateTaskStatus {
    #[validate(required, max_length(20))]
    status: String,
}
#[laravel::input]
#[validate(authenticated)]
pub struct UpdateTaskPriority {
    #[validate(required, max_length(20))]
    priority: String,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
) -> laravel::Result<Page> {
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    // Only project members and workspace owners can view tasks.
    user.authorize(ProjectPolicy::view, &project).await?;

    // Load tasks together with their creator and optional assignee.
    let tasks = project
        .tasks()
        .with((Task::created_by, Task::assigned_to))
        .order_by(Task::created_at.desc())
        .get()
        .await?;

    Ok(inertia::render(
        "tasks/Index",
        props! {
            workspaceId => workspace.id,
            workspaceName => &workspace.name,
            projectId => project.id,
            projectName => &project.name,
            tasks,
        },
    ))
}

// Display task creation page
pub async fn show_create(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
) -> laravel::Result<Page> {
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    // Only project members and workspace owners can create tasks.
    user.authorize(TaskPolicy::create, &project).await?;

    // Load project members for the optional assignee selector.
    let members = project
        .members()
        .joined()
        .query(|members| members.order_by(User::name))
        .get()
        .await?;

    // Only project managers and workspace owners can assign tasks.
    let can_assign = user.can(ProjectPolicy::manage_members, &project).await?;

    Ok(inertia::render(
        "tasks/Create",
        props! {
            workspaceId => workspace.id,
            workspaceName => &workspace.name,
            projectId => project.id,
            projectName => &project.name,
            members,
            canAssign => can_assign,
        },
    ))
}

// Store a new task inside a project
pub async fn store(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
    Valid(input): Valid<NewTask>,
) -> laravel::Result<Redirect> {
    if project.workspace_id != workspace.id {
        laravel::abort!(404, "Project not found in this workspace.");
    }

    // Check project membership and creation permission.
    user.authorize(TaskPolicy::create, &project).await?;

    // Validate the optional assignee.
    let assigned_to_id = match input.assigned_to_id {
        Some(assignee_id) => {
            // Only project managers or workspace owners can assign tasks.
            user.authorize(ProjectPolicy::manage_members, &project).await?;

            // The assignee must already belong to this project.
            let membership = project.members().joined().find(assignee_id).await?;

            if membership.is_none() {
                laravel::abort!(422, "The selected assignee is not a member of this project.");
            }

            Some(assignee_id)
        }
        None => None,
    };

    // Create task through the project relationship.
    create!(project.tasks() {
        title: &input.title,
        description: input.description,
        status: "todo",
        priority: "medium",
        due_date: input.due_date,
        created_by: &user,
        assigned_to_id,
    })
    .await?;

    // Return to the project detail page.
    Ok(Redirect::route(projects::show, (&workspace, &project)))
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
    task: Task,
) -> laravel::Result<Page> {
    // Verify that the project belongs to the requested workspace.
    if project.workspace_id != workspace.id || task.project_id != project.id {
        laravel::abort!(404, "Task not found.");
    }

    // Only project members can view this task.
    user.authorize(TaskPolicy::view, &task).await?;

    // Load creator and optional assignee.
    let task = Task::query()
        .with((Task::created_by, Task::assigned_to))
        .find_or_fail(task.id)
        .await?;

    let can_edit = user.can(TaskPolicy::update, &task).await?;

    let can_assign = user.can(TaskPolicy::assign, &task).await?;

    let can_update_status = user.can(TaskPolicy::update_status, &task).await?;

    let can_update_priority = user.can(TaskPolicy::update_priority, &task).await?;

    let can_delete = user.can(TaskPolicy::delete, &task).await?;

    Ok(inertia::render(
        "tasks/Show",
        props! {
            workspaceId => workspace.id,
            workspaceName => &workspace.name,
            projectId => project.id,
            projectName => &project.name,
            taskId => task.id,
            title => &task.title,
            description => &task.description,
            status => &task.status,
            priority => &task.priority,
            dueDate => task.due_date,
            createdByName => &task.created_by.name,
            assignedToName => task.assigned_to.as_ref().map(|member| member.name.clone()),
            canEdit => can_edit,
            canAssign => can_assign,
            canUpdateStatus => can_update_status,
            canUpdatePriority => can_update_priority,
            canDelete => can_delete,
        },
    ))
}

pub async fn show_edit(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
    task: Task,
) -> laravel::Result<Page> {
    if project.workspace_id != workspace.id || task.project_id != project.id {
        laravel::abort!(404, "Task not found.");
    }

    user.authorize(TaskPolicy::update, &task).await?;

    let can_assign = user.can(TaskPolicy::assign, &task).await?;

    // Only authorized managers receive the selectable member list.
    let members = if can_assign {
        project
            .members()
            .joined()
            .query(|members| members.order_by(User::name))
            .get()
            .await?
    } else {
        Vec::new()
    };

    Ok(inertia::render(
        "tasks/Edit",
        props! {
            workspaceId => workspace.id,
            workspaceName => &workspace.name,
            projectId => project.id,
            projectName => &project.name,
            taskId => task.id,
            title => &task.title,
            description => &task.description,
            dueDate => task.due_date,
            assignedToId => task.assigned_to_id,
            members,
            canAssign => can_assign,
        },
    ))
}

pub async fn update_task(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
    mut task: Task,
    Valid(input): Valid<EditTask>,
) -> laravel::Result<Redirect> {
    if project.workspace_id != workspace.id || task.project_id != project.id {
        laravel::abort!(404, "Task not found.");
    }

    user.authorize(TaskPolicy::update, &task).await?;

    // Determine whether this user may change the assignee.
    let can_assign = user.can(TaskPolicy::assign, &task).await?;

    let assigned_to_id = if can_assign {
        match input.assigned_to_id {
            Some(assignee_id) => {
                // The selected assignee must belong to this project.
                let membership = project.members().joined().find(assignee_id).await?;

                if membership.is_none() {
                    laravel::abort!(422, "The selected user is not a member of this project.");
                }

                Some(assignee_id)
            }
            None => None,
        }
    } else {
        // Preserve the existing assignee when the editor cannot assign tasks.
        task.assigned_to_id
    };

    let description = input
        .description
        .map(|value| value.trim().to_owned())
        .filter(|value| !value.is_empty());

    update!(task {
        title: input.title,
        description,
        assigned_to_id,
        due_date: input.due_date,
    })
    .await?;

    Ok(Redirect::route(show, (&workspace, &project, &task)))
}

pub async fn update_status(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
    mut task: Task,
    Valid(input): Valid<UpdateTaskStatus>,
) -> laravel::Result<Redirect> {
    // Ensure the project belongs to the requested workspace.
    if project.workspace_id != workspace.id || task.project_id != project.id {
        laravel::abort!(404, "Task not found.");
    }

    // Only authorized users can update this task's status.
    user.authorize(TaskPolicy::update_status, &task).await?;

    // Accept only supported task statuses.
    match input.status.as_str() {
        "todo" | "in_progress" | "in_review" | "done" => {}
        _ => {
            laravel::abort!(422, "Invalid task status.");
        }
    }

    update!(task { status: input.status }).await?;

    Ok(Redirect::back())
}

pub async fn update_priority(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
    mut task: Task,
    Valid(input): Valid<UpdateTaskPriority>,
) -> laravel::Result<Redirect> {
    // Ensure the project and task belong together.
    if project.workspace_id != workspace.id || task.project_id != project.id {
        laravel::abort!(404, "Task not found.");
    }

    // Only workspace owners and project managers can update priority.
    user.authorize(TaskPolicy::update_priority, &task).await?;

    // Accept only supported task priorities.
    match input.priority.as_str() {
        "low" | "medium" | "high" | "urgent" => {}
        _ => {
            laravel::abort!(422, "Invalid task priority.");
        }
    }

    update!(task {
        priority: input.priority,
    })
    .await?;

    Ok(Redirect::back())
}
// Delete a task
pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    project: Project,
    task: Task,
) -> laravel::Result<Redirect> {
    // Ensure the project and task belong to the requested workspace.
    if project.workspace_id != workspace.id || task.project_id != project.id {
        laravel::abort!(404, "Task not found.");
    }

    // Check whether the user is allowed to delete this task.
    user.authorize(TaskPolicy::delete, &task).await?;

    // Delete the task record.
    task.delete().await?;

    // Return to the project task listing.
    Ok(Redirect::route(index, (&workspace, &project)))
}
