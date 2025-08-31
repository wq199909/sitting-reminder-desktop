// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    api::notification::Notification, AppHandle, Manager, Window,
};

// Tauri commands
#[tauri::command]
fn show_notification(title: &str, body: &str) -> Result<(), String> {
    Notification::new("com.sittingreminder.app")
        .title(title)
        .body(body)
        .show()
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn toggle_window_visibility(window: Window) {
    if window.is_visible().unwrap_or(false) {
        let _ = window.hide();
    } else {
        let _ = window.show();
        let _ = window.set_focus();
    }
}

#[tauri::command]
fn minimize_to_tray(window: Window) {
    let _ = window.hide();
}

#[tauri::command]
fn restore_from_tray(window: Window) {
    let _ = window.show();
    let _ = window.set_focus();
}

fn main() {
    tauri::Builder::default()
        .on_window_event(|event| match event.event() {
            tauri::WindowEvent::CloseRequested { api, .. } => {
                // 阻止窗口关闭，改为隐藏窗口
                event.window().hide().unwrap();
                api.prevent_close();
            }
            _ => {}
        })
        .invoke_handler(tauri::generate_handler![
            show_notification,
            toggle_window_visibility,
            minimize_to_tray,
            restore_from_tray
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}