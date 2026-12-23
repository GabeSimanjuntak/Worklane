use laravel::prelude::*;

use crate::http::handlers::{dashboard, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.get("/dashboard", dashboard::index);

    route.fallback(async || laravel::abort(404));
}
