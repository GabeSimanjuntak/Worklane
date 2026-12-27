use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tasks", |table| {
            table.id();

            // Project that owns this task
            table
                .foreign_id("project_id")
                .constrained()
                .cascade_on_delete();

            // User who created this task
            table
                .foreign_id("created_by_id")
                .references("users")
                .restrict_on_delete();

            // Optional assigned user
            table
                .foreign_id("assigned_to_id")
                .nullable()
                .references("users")
                .null_on_delete();

            table.string("title").length(180);
            table.text("description").nullable();

            // Default task status and priority
            table.string("status").default("todo");
            table.string("priority").default("medium");

            // Optional deadline
            table.date("due_date").nullable();

            table.timestamps();

            // Optimize task queries
            table.index(["project_id", "status"]);
            table.index(["project_id", "priority"]);
            table.index(["assigned_to_id", "status"]);
            table.index(["project_id", "due_date"]);
        })
        .await
}
