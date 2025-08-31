#!/bin/bash

# 久坐喝水提醒桌面应用 - 多平台构建脚本
# 支持构建 macOS x86、macOS ARM、Windows 三种目标平台

set -e

echo "🚀 开始构建久坐喝水提醒桌面应用的多平台版本..."

# 检查必要的工具
check_dependencies() {
    echo "🔍 检查构建依赖..."
    
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js 未安装，请先安装 Node.js >= 16.0.0"
        exit 1
    fi
    
    if ! command -v cargo &> /dev/null; then
        echo "❌ Rust 未安装，请先安装 Rust >= 1.60.0"
        exit 1
    fi
    
    if ! command -v tauri &> /dev/null; then
        echo "📦 安装 Tauri CLI..."
        cargo install tauri-cli
    fi
    
    echo "✅ 依赖检查完成"
}

# 安装前端依赖
install_dependencies() {
    echo "📦 安装前端依赖..."
    npm install
    echo "✅ 前端依赖安装完成"
}

# 添加 Rust 构建目标
add_rust_targets() {
    echo "🎯 添加 Rust 构建目标..."
    
    # macOS targets
    rustup target add x86_64-apple-darwin
    rustup target add aarch64-apple-darwin
    
    # Windows target (仅在 macOS/Linux 上需要额外配置)
    if [[ "$OSTYPE" == "darwin"* ]]; then
        rustup target add x86_64-pc-windows-msvc
        echo "⚠️  注意：在 macOS 上交叉编译 Windows 可能需要额外配置"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        rustup target add x86_64-pc-windows-msvc
        echo "⚠️  注意：在 Linux 上交叉编译 Windows 可能需要额外配置"
    fi
    
    echo "✅ Rust 构建目标添加完成"
}

# 构建前端资源
build_frontend() {
    echo "🏗️  构建前端资源..."
    npm run build
    echo "✅ 前端构建完成"
}

# 构建 macOS x86 版本
build_mac_x86() {
    echo "🍎 构建 macOS x86 版本..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        tauri build --target x86_64-apple-darwin
        echo "✅ macOS x86 版本构建完成"
    else
        echo "⚠️  跳过 macOS x86 构建（当前不在 macOS 系统）"
    fi
}

# 构建 macOS ARM 版本
build_mac_arm() {
    echo "🍎 构建 macOS ARM 版本..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        tauri build --target aarch64-apple-darwin
        echo "✅ macOS ARM 版本构建完成"
    else
        echo "⚠️  跳过 macOS ARM 构建（当前不在 macOS 系统）"
    fi
}

# 构建 Windows 版本
build_windows() {
    echo "🪟 构建 Windows 版本..."
    if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
        tauri build --target x86_64-pc-windows-msvc
        echo "✅ Windows 版本构建完成"
    else
        echo "⚠️  跳过 Windows 构建（交叉编译可能需要额外配置）"
        echo "    建议在 Windows 系统上构建 Windows 版本"
    fi
}

# 显示构建结果
show_results() {
    echo ""
    echo "🎉 构建完成！"
    echo ""
    echo "📦 构建产物位置："
    echo "   src-tauri/target/x86_64-apple-darwin/release/bundle/"
    echo "   src-tauri/target/aarch64-apple-darwin/release/bundle/"
    echo "   src-tauri/target/x86_64-pc-windows-msvc/release/bundle/"
    echo ""
    echo "📋 包体信息："
    echo "   - macOS (.app/.dmg): 约 8-12MB"
    echo "   - Windows (.exe/.msi): 约 6-10MB"
    echo "   - 内存占用: ~30MB"
    echo ""
}

# 主函数
main() {
    check_dependencies
    install_dependencies
    add_rust_targets
    build_frontend
    
    # 根据命令行参数构建特定平台
    case "${1:-all}" in
        "mac-x86")
            build_mac_x86
            ;;
        "mac-arm")
            build_mac_arm
            ;;
        "windows")
            build_windows
            ;;
        "all")
            build_mac_x86
            build_mac_arm
            build_windows
            ;;
        *)
            echo "❌ 未知的构建目标: $1"
            echo "用法: $0 [mac-x86|mac-arm|windows|all]"
            exit 1
            ;;
    esac
    
    show_results
}

# 执行主函数
main "$@"