use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("projects", |table| {
            table.id();

            table
                .foreign_id("workspace_id")
                .constrained()
                .cascade_on_delete();

            table
                .foreign_id("created_by_id")
                .references("users")
                .restrict_on_delete();

            table.string("name");
            table.string("slug");

            table.text("description").nullable();

            table.string("status").default("planning");

            table.timestamps();

            table.unique(["workspace_id", "slug"]);

            table.index(["workspace_id", "status"]);
        })
        .await
}
