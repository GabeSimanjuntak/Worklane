use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{auth, dashboard, welcome};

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
        route.post("/logout", auth::logout);
    });

    route.fallback(async || laravel::abort(404));
}
