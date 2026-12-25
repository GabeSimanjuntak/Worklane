use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{auth, dashboard, welcome, workspaces};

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

        route.post("/logout", auth::logout);
    });

    route.fallback(async || laravel::abort(404));
}
