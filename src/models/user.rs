use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{BelongsToMany, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Project, ProjectMember, Task, Workspace, WorkspaceMember};

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,

    #[serde(skip)]
    pub password: PasswordHash,

    #[serde(skip)]
    pub remember_token: Option<RememberToken>,

    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to_many]
    pub workspaces: BelongsToMany<Workspace, WorkspaceMember>,

    #[has_many(foreign_key = "created_by_id")]
    pub created_projects: HasMany<Project>,

    #[belongs_to_many]
    pub projects: BelongsToMany<Project, ProjectMember>,

    #[has_many(foreign_key = "created_by_id")]
    pub created_tasks: HasMany<Task>,

    #[has_many(foreign_key = "assigned_to_id")]
    pub assigned_tasks: HasMany<Task>,
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }
}
