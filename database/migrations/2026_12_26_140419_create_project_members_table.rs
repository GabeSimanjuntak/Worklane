use laravel::db::{Driver, Transaction};

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    // Create project_members pivot table
    tx.schema()
        .create("project_members", |table| {
            table.id();

            table
                .foreign_id("project_id")
                .constrained()
                .cascade_on_delete();

            table
                .foreign_id("user_id")
                .constrained()
                .cascade_on_delete();

            table.string("role");

            table.timestamps();

            // A user can only belong to a project once
            table.unique(["project_id", "user_id"]);

            // Optimize project member and role queries
            table.index(["project_id", "role"]);
        })
        .await?;

    // Backfill existing projects:
    // The original creator becomes the initial project manager.
    tx.query(
        "INSERT INTO project_members
            (project_id, user_id, role, created_at, updated_at)
         SELECT
            id,
            created_by_id,
            'project_manager',
            CURRENT_TIMESTAMP,
            CURRENT_TIMESTAMP
         FROM projects",
    )
    .statement()
    .await?;

    // Enforce one project manager per project where partial indexes
    // are supported.
    let manager_index = match tx.driver() {
        Driver::Postgres | Driver::Sqlite => Some(
            "CREATE UNIQUE INDEX project_members_one_manager_per_project
             ON project_members (project_id)
             WHERE role = 'project_manager'",
        ),
        Driver::MySql | Driver::MariaDb => None,
    };

    if let Some(sql) = manager_index {
        tx.query(sql).statement().await?;
    }

    Ok(())
}
