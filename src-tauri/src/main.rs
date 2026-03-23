use tauri::Manager;
use std::process::{Command, Child};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            // 找到 resources 目錄下的 backend binary
            let resource_dir = app
                .path()
                .resource_dir()
                .expect("failed to resolve resource dir");

            let backend_dir = resource_dir.join("resources").join("stillread-backend");
            let backend_bin = backend_dir.join("stillread-backend");

            println!("[Tauri] Backend binary: {:?}", backend_bin);
            println!("[Tauri] Backend dir: {:?}", backend_dir);

            // 用 std::process::Command 啟動，設定 working directory 為 backend 目錄
            let child = Command::new(&backend_bin)
                .args(["--port", "8000"])
                .current_dir(&backend_dir)
                .spawn()
                .expect("failed to spawn backend process");

            println!("[Tauri] Backend started with PID: {}", child.id());

            // 存起來，app 關閉時一起終止
            app.manage(std::sync::Mutex::new(Some(child)));

            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { .. } = event {
                if let Some(child_mutex) = window
                    .app_handle()
                    .try_state::<std::sync::Mutex<Option<Child>>>()
                {
                    if let Ok(mut child_opt) = child_mutex.lock() {
                        if let Some(mut child) = child_opt.take() {
                            let _ = child.kill();
                        }
                    }
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

fn main() {
    run();
}
