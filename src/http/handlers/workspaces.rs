use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, joined, update};
use laravel::prelude::*;
use laravel::validation::Valid;

use crate::models::{User, Workspace, WorkspaceMember, WorkspacePolicy};

#[laravel::input]
#[validate(authenticated)]
pub struct NewWorkspace {
    #[validate(required, max_length(120))]
    name: String,

    #[transform(lowercase)]
    #[validate(required, max_length(120), unique(Workspace::slug))]
    slug: String,

    #[serde(default)]
    description: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SwitchWorkspace {
    workspace_id: u64,
}

#[laravel::input]
#[validate(authenticated)]
pub struct EditWorkspace {
    #[validate(required, max_length(120))]
    name: String,

    #[validate(max_length(2000))]
    description: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct AddWorkspaceMember {
    #[transform(lowercase)]
    #[validate(required, email, max_length(255))]
    email: String,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateWorkspaceMemberRole {
    #[validate(required, max_length(20))]
    role: String,
}

// Display workspace creation page
pub async fn show_create() -> Page {
    inertia::render("workspaces/Create", props! {})
}

// Display all workspaces belonging to authenticated user
pub async fn index(Authenticated(user): Authenticated<User>, session: Session) -> laravel::Result<Page> {
    let workspaces = user
        .workspaces()
        .joined()
        .query(|workspaces| workspaces.order_by(Workspace::name))
        .get()
        .await?;

    let stored_active_id: Option<u64> = session.get("active_workspace_id");

    let active_workspace_id = stored_active_id
        .filter(|id| workspaces.iter().any(|workspace| workspace.id == *id))
        .or_else(|| workspaces.first().map(|workspace| workspace.id));

    match active_workspace_id {
        Some(id) => session.put("active_workspace_id", id),
        None => session.forget("active_workspace_id"),
    }

    Ok(inertia::render(
        "workspaces/Index",
        props! {
            workspaces,
            activeWorkspaceId => active_workspace_id,
        },
    ))
}

// Create workspace and automatically assign creator as owner
pub async fn store(
    Authenticated(user): Authenticated<User>,
    session: Session,
    Valid(input): Valid<NewWorkspace>,
) -> laravel::Result<Redirect> {
    let workspace_id = db::transaction(async |_| {
        let workspace = create!(Workspace {
            name: &input.name,
            slug: &input.slug,
            description: input.description.clone(),
        })
        .await?;

        user.workspaces()
            .attach((&workspace, joined!(WorkspaceMember { role: "owner" })))
            .await?;

        Ok(workspace.id)
    })
    .await?;

    session.put("active_workspace_id", workspace_id);

    Ok(Redirect::to("/workspaces"))
}

// Switch active workspace
pub async fn switch(
    Authenticated(user): Authenticated<User>,
    session: Session,
    Valid(input): Valid<SwitchWorkspace>,
) -> laravel::Result<Redirect> {
    let workspaces = user.workspaces().get().await?;

    let is_member = workspaces.iter().any(|workspace| workspace.id == input.workspace_id);

    if !is_member {
        laravel::abort!(403, "You are not a member of this workspace.");
    }

    session.put("active_workspace_id", input.workspace_id);

    Ok(Redirect::to("/workspaces"))
}

// Display workspace detail
pub async fn show(Authenticated(user): Authenticated<User>, workspace: Workspace) -> laravel::Result<Page> {
    user.authorize(WorkspacePolicy::view, &workspace).await?;

    let can_edit = user.can(WorkspacePolicy::update, &workspace).await?;

    Ok(inertia::render(
        "workspaces/Show",
        props! {
            workspaceId => workspace.id,
            name => &workspace.name,
            slug => &workspace.slug,
            description => &workspace.description,
            canEdit => can_edit,
        },
    ))
}

// Display workspace edit page
pub async fn show_edit(Authenticated(user): Authenticated<User>, workspace: Workspace) -> laravel::Result<Page> {
    user.authorize(WorkspacePolicy::update, &workspace).await?;

    Ok(inertia::render(
        "workspaces/Edit",
        props! {
            workspaceId => workspace.id,
            name => &workspace.name,
            slug => &workspace.slug,
            description => &workspace.description,
        },
    ))
}

// Update workspace information
pub async fn update_workspace(
    Authenticated(user): Authenticated<User>,
    mut workspace: Workspace,
    Valid(input): Valid<EditWorkspace>,
) -> laravel::Result<Redirect> {
    user.authorize(WorkspacePolicy::update, &workspace).await?;

    let description = match input.description.trim() {
        "" => None,
        value => Some(value.to_owned()),
    };

    update!(workspace {
        name: input.name,
        description,
    })
    .await?;

    Ok(Redirect::to("/workspaces"))
}

// Display workspace members
pub async fn members(Authenticated(user): Authenticated<User>, workspace: Workspace) -> laravel::Result<Page> {
    user.authorize(WorkspacePolicy::view, &workspace).await?;

    let members = workspace
        .members()
        .joined()
        .query(|members| members.order_by(User::name))
        .get()
        .await?;

    let can_manage_members = user.can(WorkspacePolicy::manage_members, &workspace).await?;

    Ok(inertia::render(
        "workspaces/Members",
        props! {
            workspaceId => workspace.id,
            workspaceName => &workspace.name,
            members,
            canManageMembers => can_manage_members,
        },
    ))
}

// Add a registered user to the workspace
pub async fn add_member(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    Valid(input): Valid<AddWorkspaceMember>,
) -> laravel::Result<Redirect> {
    user.authorize(WorkspacePolicy::manage_members, &workspace).await?;

    let member = User::first_where(User::email.eq(input.email.as_str())).await?;

    let Some(member) = member else {
        laravel::abort!(404, "No registered user found with that email.");
    };

    let already_member = workspace.members().joined().find(member.id).await?.is_some();

    if already_member {
        laravel::abort!(422, "This user is already a member of this workspace.");
    }

    workspace
        .members()
        .attach((&member, joined!(WorkspaceMember { role: "member" })))
        .await?;

    Ok(Redirect::back())
}

// Update a workspace member's role
pub async fn update_member_role(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    member: User,
    Valid(input): Valid<UpdateWorkspaceMemberRole>,
) -> laravel::Result<Redirect> {
    user.authorize(WorkspacePolicy::manage_members, &workspace).await?;

    if input.role != "owner" && input.role != "member" {
        laravel::abort!(422, "Invalid workspace member role.");
    }

    let membership = workspace.members().joined().find(member.id).await?;

    let Some(membership) = membership else {
        laravel::abort!(404, "This user is not a member of this workspace.");
    };

    if membership.join.role == "owner" {
        laravel::abort!(422, "Workspace owner roles cannot be changed here.");
    }

    workspace
        .members()
        .update_join_row(&member, joined!(WorkspaceMember { role: input.role }))
        .await?;

    Ok(Redirect::back())
}

// Remove a member from the workspace
pub async fn remove_member(
    Authenticated(user): Authenticated<User>,
    workspace: Workspace,
    member: User,
) -> laravel::Result<Redirect> {
    user.authorize(WorkspacePolicy::manage_members, &workspace).await?;

    let membership = workspace.members().joined().find(member.id).await?;

    let Some(membership) = membership else {
        laravel::abort!(404, "This user is not a member of this workspace.");
    };

    if membership.join.role == "owner" {
        laravel::abort!(422, "Workspace owners cannot be removed.");
    }

    workspace.members().detach(&member).await?;

    Ok(Redirect::back())
}
