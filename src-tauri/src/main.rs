// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    api::notification::Notification, Window,
};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use std::thread;

// 全局计时器状态
struct TimerState {
    sitting_timer: Option<TimerInfo>,
    drinking_timer: Option<TimerInfo>,
    is_running: bool,
}

#[derive(Clone)]
struct TimerInfo {
    remaining_seconds: u64,
    interval_seconds: u64,
    enabled: bool,
    last_update: Instant,
}

type GlobalTimerState = Arc<Mutex<TimerState>>;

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
fn start_background_timer(
    window: Window,
    sitting_interval: u64,
    drinking_interval: u64,
    sitting_enabled: bool,
    drinking_enabled: bool,
    state: tauri::State<GlobalTimerState>
) -> Result<(), String> {
    println!("启动后台计时器: 久坐{}分钟, 喝水{}分钟", sitting_interval, drinking_interval);
    
    let mut timer_state = state.lock().unwrap();
    timer_state.is_running = true;
    timer_state.sitting_timer = Some(TimerInfo {
        remaining_seconds: sitting_interval * 60,
        interval_seconds: sitting_interval * 60,
        enabled: sitting_enabled,
        last_update: Instant::now(),
    });
    timer_state.drinking_timer = Some(TimerInfo {
        remaining_seconds: drinking_interval * 60,
        interval_seconds: drinking_interval * 60,
        enabled: drinking_enabled,
        last_update: Instant::now(),
    });
    
    let timer_state_clone = Arc::clone(&state.inner());
    let window_clone = window.clone();
    
    // 启动后台计时线程
    thread::spawn(move || {
        loop {
            thread::sleep(Duration::from_secs(1));
            
            let mut state = timer_state_clone.lock().unwrap();
            if !state.is_running {
                break;
            }
            
            let now = Instant::now();
            
            // 更新久坐计时器
            if let Some(ref mut timer) = state.sitting_timer {
                if timer.enabled && timer.remaining_seconds > 0 {
                    timer.remaining_seconds = timer.remaining_seconds.saturating_sub(1);
                    if timer.remaining_seconds == 0 {
                        // 触发久坐提醒
                        let _ = Notification::new("com.sittingreminder.app")
                            .title("久坐提醒")
                            .body("起来走走吧，别让腰椎替你加班！🚶‍♂️")
                            .show();
                        
                        // 通知前端
                        let _ = window_clone.emit("sitting-reminder", ());
                        
                        // 重置计时器
                        timer.remaining_seconds = timer.interval_seconds;
                        timer.last_update = now;
                        
                        println!("久坐提醒已触发，计时器已重置");
                    }
                }
            }
            
            // 更新喝水计时器
            if let Some(ref mut timer) = state.drinking_timer {
                if timer.enabled && timer.remaining_seconds > 0 {
                    timer.remaining_seconds = timer.remaining_seconds.saturating_sub(1);
                    if timer.remaining_seconds == 0 {
                        // 触发喝水提醒
                        let _ = Notification::new("com.sittingreminder.app")
                            .title("喝水提醒")
                            .body("喝口水，代码不会跑～💧")
                            .show();
                        
                        // 通知前端
                        let _ = window_clone.emit("drinking-reminder", ());
                        
                        // 重置计时器
                        timer.remaining_seconds = timer.interval_seconds;
                        timer.last_update = now;
                        
                        println!("喝水提醒已触发，计时器已重置");
                    }
                }
            }
            
            // 向前端发送计时器状态更新
            let _ = window_clone.emit("timer-update", serde_json::json!({
                "sitting_time_left": state.sitting_timer.as_ref().map(|t| t.remaining_seconds).unwrap_or(0),
                "drinking_time_left": state.drinking_timer.as_ref().map(|t| t.remaining_seconds).unwrap_or(0)
            }));
        }
    });
    
    Ok(())
}

#[tauri::command]
fn stop_background_timer(state: tauri::State<GlobalTimerState>) -> Result<(), String> {
    println!("停止后台计时器");
    let mut timer_state = state.lock().unwrap();
    timer_state.is_running = false;
    Ok(())
}

#[tauri::command]
fn get_timer_state(state: tauri::State<GlobalTimerState>) -> Result<serde_json::Value, String> {
    let timer_state = state.lock().unwrap();
    Ok(serde_json::json!({
        "is_running": timer_state.is_running,
        "sitting_time_left": timer_state.sitting_timer.as_ref().map(|t| t.remaining_seconds).unwrap_or(0),
        "drinking_time_left": timer_state.drinking_timer.as_ref().map(|t| t.remaining_seconds).unwrap_or(0)
    }))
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
    let timer_state = Arc::new(Mutex::new(TimerState {
        sitting_timer: None,
        drinking_timer: None,
        is_running: false,
    }));
    
    tauri::Builder::default()
        .manage(timer_state)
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
            restore_from_tray,
            start_background_timer,
            stop_background_timer,
            get_timer_state
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}