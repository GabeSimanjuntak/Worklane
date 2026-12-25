use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, joined};
use laravel::prelude::*;
use laravel::validation::Valid;

use crate::models::{User, Workspace, WorkspaceMember};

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

pub async fn show_create() -> Page {
    inertia::render("workspaces/Create", props! {})
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewWorkspace>,
) -> laravel::Result<Redirect> {
    db::transaction(async |_| {
        let workspace = create!(Workspace {
            name: &input.name,
            slug: &input.slug,
            description: input.description.clone(),
        })
        .await?;

        user.workspaces()
            .attach((&workspace, joined!(WorkspaceMember { role: "owner" })))
            .await?;

        Ok(())
    })
    .await?;

    Ok(Redirect::to("/dashboard"))
}
