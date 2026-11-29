#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    menu::{MenuBuilder, SubmenuBuilder},
    webview::WebviewWindowBuilder,
    AppHandle, Manager, WebviewUrl,
};
use tauri_plugin_notification::NotificationExt;

const SITE_URL: &str = "https://padhle-bhai-three.vercel.app";

fn site_path(path: &str) -> String {
    format!("{}{}", SITE_URL, path)
}

fn navigate(app: &AppHandle, path: &str) {
    if let Some(window) = app.get_webview_window("main") {
        let url = site_path(path).replace('\\', "\\\\").replace('\'', "\\'");
        let _ = window.eval(&format!("window.location.href = '{}';", url));
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn open_mini(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("mini") {
        let _ = window.show();
        let _ = window.set_focus();
        return;
    }

    let url = match site_path("/app/focus?mini=1").parse() {
        Ok(url) => url,
        Err(_) => return,
    };

    let _ = WebviewWindowBuilder::new(app, "mini", WebviewUrl::External(url))
        .title("Padhle Mittar Mini")
        .inner_size(390.0, 280.0)
        .min_inner_size(320.0, 220.0)
        .always_on_top(true)
        .resizable(true)
        .center()
        .build();
}

fn notify(app: &AppHandle, title: &str, body: &str) {
    let _ = app.notification().builder().title(title).body(body).show();
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            let app_menu = SubmenuBuilder::new(app, "Padhle Mittar")
                .text("nav_start", "Open full desk")
                .text("send_reminder", "Send study reminder")
                .text("reload", "Reload desk")
                .build()?;
            let desk_menu = SubmenuBuilder::new(app, "Desk")
                .text("nav_desk", "Today")
                .text("nav_planner", "Planner")
                .text("nav_practice", "Practice")
                .text("nav_mistakes", "Mistake bank")
                .text("nav_analytics", "Analytics")
                .build()?;
            let tools_menu = SubmenuBuilder::new(app, "Tools")
                .text("nav_focus", "Focus timer")
                .text("nav_test", "Mock test")
                .text("nav_notes", "Notes")
                .text("nav_syllabus", "Syllabus")
                .text("nav_doubt", "Doubt solver")
                .text("open_mini", "Open mini focus")
                .build()?;
            let together_menu = SubmenuBuilder::new(app, "Together")
                .text("nav_adda", "ADDA / Squads")
                .text("nav_battle", "Battle")
                .text("nav_friends", "Friends")
                .text("nav_chat", "Chat")
                .build()?;
            let profile_menu = SubmenuBuilder::new(app, "Profile")
                .text("nav_profile", "Profile")
                .text("nav_account", "Account & sync")
                .text("nav_notifications", "Notifications")
                .text("nav_pet", "Pet")
                .text("nav_shop", "Shop")
                .build()?;

            let menu = MenuBuilder::new(app)
                .items(&[
                    &app_menu,
                    &desk_menu,
                    &tools_menu,
                    &together_menu,
                    &profile_menu,
                ])
                .build()?;
            app.set_menu(menu)?;

            app.on_menu_event(move |app, event| match event.id().0.as_str() {
                "nav_start" => navigate(app, "/start"),
                "reload" => navigate(app, "/start"),
                "nav_desk" => navigate(app, "/app"),
                "nav_planner" => navigate(app, "/app/planner"),
                "nav_practice" => navigate(app, "/app/practice"),
                "nav_mistakes" => navigate(app, "/app/mistakes"),
                "nav_analytics" => navigate(app, "/app/analytics"),
                "nav_focus" => navigate(app, "/app/focus"),
                "nav_test" => navigate(app, "/app/test"),
                "nav_notes" => navigate(app, "/app/notes"),
                "nav_syllabus" => navigate(app, "/app/syllabus"),
                "nav_doubt" => navigate(app, "/app/doubt"),
                "nav_adda" => navigate(app, "/app/adda"),
                "nav_battle" => navigate(app, "/app/battle"),
                "nav_friends" => navigate(app, "/app/friends"),
                "nav_chat" => navigate(app, "/app/chat"),
                "nav_profile" => navigate(app, "/app/profile"),
                "nav_account" => navigate(app, "/app/account"),
                "nav_notifications" => navigate(app, "/app/notifications"),
                "nav_pet" => navigate(app, "/app/pet"),
                "nav_shop" => navigate(app, "/app/shop"),
                "open_mini" => open_mini(app),
                "send_reminder" => notify(
                    app,
                    "Padhle Mittar",
                    "Your desk is open. Pick one small mission and finish it.",
                ),
                _ => {}
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running Padhle Mittar Desk");
}
