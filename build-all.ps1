# 久坐喝水提醒桌面应用 - Windows 构建脚本
# PowerShell 版本

param(
    [string]$Target = "all"
)

$ErrorActionPreference = "Stop"

Write-Host "🚀 开始构建久坐喝水提醒桌面应用..." -ForegroundColor Green

# 检查必要的工具
function Test-Dependencies {
    Write-Host "🔍 检查构建依赖..." -ForegroundColor Yellow
    
    if (!(Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Host "❌ Node.js 未安装，请先安装 Node.js >= 16.0.0" -ForegroundColor Red
        exit 1
    }
    
    if (!(Get-Command cargo -ErrorAction SilentlyContinue)) {
        Write-Host "❌ Rust 未安装，请先安装 Rust >= 1.60.0" -ForegroundColor Red
        exit 1
    }
    
    if (!(Get-Command tauri -ErrorAction SilentlyContinue)) {
        Write-Host "📦 安装 Tauri CLI..." -ForegroundColor Yellow
        cargo install tauri-cli
    }
    
    Write-Host "✅ 依赖检查完成" -ForegroundColor Green
}

# 安装前端依赖
function Install-Dependencies {
    Write-Host "📦 安装前端依赖..." -ForegroundColor Yellow
    npm install
    Write-Host "✅ 前端依赖安装完成" -ForegroundColor Green
}

# 添加 Rust 构建目标
function Add-RustTargets {
    Write-Host "🎯 添加 Rust 构建目标..." -ForegroundColor Yellow
    
    rustup target add x86_64-pc-windows-msvc
    rustup target add x86_64-apple-darwin
    rustup target add aarch64-apple-darwin
    
    Write-Host "✅ Rust 构建目标添加完成" -ForegroundColor Green
}

# 构建前端资源
function Build-Frontend {
    Write-Host "🏗️  构建前端资源..." -ForegroundColor Yellow
    npm run build
    Write-Host "✅ 前端构建完成" -ForegroundColor Green
}

# 构建 Windows 版本
function Build-Windows {
    Write-Host "🪟 构建 Windows 版本..." -ForegroundColor Yellow
    tauri build --target x86_64-pc-windows-msvc
    Write-Host "✅ Windows 版本构建完成" -ForegroundColor Green
}

# 构建 macOS x86 版本
function Build-MacX86 {
    Write-Host "🍎 构建 macOS x86 版本..." -ForegroundColor Yellow
    Write-Host "⚠️  注意：在 Windows 上交叉编译 macOS 需要额外配置" -ForegroundColor Yellow
    # tauri build --target x86_64-apple-darwin
    Write-Host "⚠️  跳过 macOS x86 构建（建议在 macOS 系统上构建）" -ForegroundColor Yellow
}

# 构建 macOS ARM 版本
function Build-MacARM {
    Write-Host "🍎 构建 macOS ARM 版本..." -ForegroundColor Yellow
    Write-Host "⚠️  注意：在 Windows 上交叉编译 macOS 需要额外配置" -ForegroundColor Yellow
    # tauri build --target aarch64-apple-darwin
    Write-Host "⚠️  跳过 macOS ARM 构建（建议在 macOS 系统上构建）" -ForegroundColor Yellow
}

# 显示构建结果
function Show-Results {
    Write-Host ""
    Write-Host "🎉 构建完成！" -ForegroundColor Green
    Write-Host ""
    Write-Host "📦 构建产物位置："
    Write-Host "   src-tauri\target\x86_64-pc-windows-msvc\release\bundle\"
    Write-Host ""
    Write-Host "📋 包体信息："
    Write-Host "   - Windows (.exe/.msi): 约 6-10MB"
    Write-Host "   - 内存占用: ~30MB"
    Write-Host ""
}

# 主函数
function Main {
    Test-Dependencies
    Install-Dependencies
    Add-RustTargets
    Build-Frontend
    
    switch ($Target) {
        "windows" {
            Build-Windows
        }
        "mac-x86" {
            Build-MacX86
        }
        "mac-arm" {
            Build-MacARM
        }
        "all" {
            Build-Windows
            Build-MacX86
            Build-MacARM
        }
        default {
            Write-Host "❌ 未知的构建目标: $Target" -ForegroundColor Red
            Write-Host "用法: .\build-all.ps1 [-Target windows|mac-x86|mac-arm|all]"
            exit 1
        }
    }
    
    Show-Results
}

# 执行主函数
Main