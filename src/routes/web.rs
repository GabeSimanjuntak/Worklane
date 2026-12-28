use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{auth, dashboard, projects, tasks, welcome, workspaces};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    // Guest-only routes
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/register", auth::show_register);
        route.post("/register", auth::store);

        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
    });

    // Authenticated-only routes
    route.middleware(Authenticate).group(|route| {
        route.get("/dashboard", dashboard::index);
        route.get("/workspaces", workspaces::index);
        route.get("/workspaces/create", workspaces::show_create);
        route.post("/workspaces", workspaces::store);
        route.post("/workspaces/switch", workspaces::switch);

        // Workspace detail and edit
        route.get("/workspaces/{workspace}", workspaces::show);
        route.get("/workspaces/{workspace}/edit", workspaces::show_edit);
        route.put("/workspaces/{workspace}", workspaces::update_workspace);
        route.get("/workspaces/{workspace}/members", workspaces::members);
        route.post("/workspaces/{workspace}/members", workspaces::add_member);
        route.patch(
            "/workspaces/{workspace}/members/{user}/role",
            workspaces::update_member_role,
        );
        route.delete("/workspaces/{workspace}/members/{user}", workspaces::remove_member);

        // Project management
        route.get("/workspaces/{workspace}/projects/create", projects::show_create);
        route.post("/workspaces/{workspace}/projects", projects::store);
        route.get("/workspaces/{workspace}/projects", projects::index);
        route.get("/workspaces/{workspace}/projects/{project}", projects::show);
        route.get("/workspaces/{workspace}/projects/{project}/edit", projects::show_edit);
        route.put("/workspaces/{workspace}/projects/{project}", projects::update_project);
        route.patch(
            "/workspaces/{workspace}/projects/{project}/status",
            projects::update_status,
        );
        route.delete("/workspaces/{workspace}/projects/{project}", projects::destroy);
        route.get("/workspaces/{workspace}/projects/{project}/members", projects::members);
        route.post(
            "/workspaces/{workspace}/projects/{project}/members",
            projects::add_member,
        );
        route.patch(
            "/workspaces/{workspace}/projects/{project}/members/{user}/manager",
            projects::transfer_manager,
        );
        route.delete(
            "/workspaces/{workspace}/projects/{project}/members/{user}",
            projects::remove_member,
        );

        // Task management
        route.get(
            "/workspaces/{workspace}/projects/{project}/tasks/create",
            tasks::show_create,
        );
        route.post("/workspaces/{workspace}/projects/{project}/tasks", tasks::store);
        route.get("/workspaces/{workspace}/projects/{project}/tasks", tasks::index);
        route.get("/workspaces/{workspace}/projects/{project}/tasks/{task}", tasks::show);
        route.get(
            "/workspaces/{workspace}/projects/{project}/tasks/{task}/edit",
            tasks::show_edit,
        );
        route.put(
            "/workspaces/{workspace}/projects/{project}/tasks/{task}",
            tasks::update_task,
        );
        route.patch(
            "/workspaces/{workspace}/projects/{project}/tasks/{task}/status",
            tasks::update_status,
        );
        route.patch(
            "/workspaces/{workspace}/projects/{project}/tasks/{task}/priority",
            tasks::update_priority,
        );
        route.delete(
            "/workspaces/{workspace}/projects/{project}/tasks/{task}",
            tasks::destroy,
        );

        route.post("/logout", auth::logout);
    });

    route.fallback(async || laravel::abort(404));
}
