#!/bin/bash

# 开发环境设置脚本

set -e

echo "🔧 设置久坐喝水提醒应用开发环境..."
echo ""

# 检查并安装 Rust
setup_rust() {
    echo "🦀 设置 Rust 环境..."
    
    if ! command -v rustc &> /dev/null; then
        echo "📦 安装 Rust..."
        curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
        
        # 添加到当前会话的 PATH
        source "$HOME/.cargo/env"
        echo "✅ Rust 安装完成"
    else
        echo "✅ Rust 已安装: $(rustc --version)"
    fi
    
    # 更新 Rust
    echo "🔄 更新 Rust..."
    rustup update
    
    # 添加构建目标
    echo "🎯 添加构建目标..."
    rustup target add x86_64-apple-darwin
    rustup target add aarch64-apple-darwin
    rustup target add x86_64-pc-windows-msvc
    
    echo "✅ Rust 环境设置完成"
}

# 安装 Tauri CLI
setup_tauri_cli() {
    echo "⚡ 设置 Tauri CLI..."
    
    if ! command -v tauri &> /dev/null; then
        echo "📦 安装 Tauri CLI..."
        cargo install tauri-cli
        echo "✅ Tauri CLI 安装完成"
    else
        echo "✅ Tauri CLI 已安装: $(tauri --version)"
    fi
}

# 安装前端依赖
setup_frontend() {
    echo "🌐 设置前端环境..."
    
    if [ ! -d "node_modules" ]; then
        echo "📦 安装前端依赖..."
        npm install
        echo "✅ 前端依赖安装完成"
    else
        echo "✅ 前端依赖已安装"
    fi
}

# 验证环境
verify_environment() {
    echo "🔍 验证环境设置..."
    echo ""
    
    # 检查版本
    echo "📋 版本信息："
    echo "   Node.js: $(node --version)"
    echo "   npm: v$(npm --version)"
    echo "   Rust: $(rustc --version)"
    echo "   Cargo: $(cargo --version)"
    echo "   Tauri CLI: $(tauri --version)"
    
    echo ""
    echo "🎯 构建目标："
    rustup target list --installed | grep -E "(apple-darwin|windows-msvc)" || true
    
    echo ""
    echo "✅ 环境验证完成"
}

# 主函数
main() {
    # 检查是否在正确的目录
    if [ ! -f "package.json" ] || [ ! -f "src-tauri/Cargo.toml" ]; then
        echo "❌ 请在项目根目录运行此脚本"
        exit 1
    fi
    
    setup_rust
    setup_tauri_cli  
    setup_frontend
    verify_environment
    
    echo ""
    echo "🎉 开发环境设置完成！"
    echo ""
    echo "📋 接下来可以运行："
    echo "   开发模式: npm run tauri:dev"
    echo "   构建应用: npm run tauri:build"
    echo "   多平台构建: ./build-all.sh all"
    echo "   环境检查: ./scripts/check-env.sh"
}

# 执行主函数
main "$@"