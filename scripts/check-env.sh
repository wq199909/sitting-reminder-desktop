#!/bin/bash

# 构建环境检查脚本

echo "🔍 检查构建环境..."
echo ""

# 检查 Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js: $NODE_VERSION"
    
    # 检查版本是否满足要求 (>= 16.0.0)
    NODE_MAJOR=$(echo $NODE_VERSION | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_MAJOR" -ge 16 ]; then
        echo "   ✅ 版本满足要求 (>= 16.0.0)"
    else
        echo "   ❌ 版本过低，需要 >= 16.0.0"
    fi
else
    echo "❌ Node.js 未安装"
fi

# 检查 npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo "✅ npm: v$NPM_VERSION"
else
    echo "❌ npm 未安装"
fi

# 检查 Rust
if command -v rustc &> /dev/null; then
    RUST_VERSION=$(rustc --version)
    echo "✅ Rust: $RUST_VERSION"
    
    # 检查版本是否满足要求 (>= 1.60.0)
    RUST_MAJOR=$(echo $RUST_VERSION | cut -d' ' -f2 | cut -d'.' -f1)
    RUST_MINOR=$(echo $RUST_VERSION | cut -d' ' -f2 | cut -d'.' -f2)
    if [ "$RUST_MAJOR" -ge 1 ] && [ "$RUST_MINOR" -ge 60 ]; then
        echo "   ✅ 版本满足要求 (>= 1.60.0)"
    else
        echo "   ❌ 版本过低，需要 >= 1.60.0"
    fi
else
    echo "❌ Rust 未安装"
fi

# 检查 Cargo
if command -v cargo &> /dev/null; then
    CARGO_VERSION=$(cargo --version)
    echo "✅ Cargo: $CARGO_VERSION"
else
    echo "❌ Cargo 未安装"
fi

# 检查 Tauri CLI
if command -v tauri &> /dev/null; then
    TAURI_VERSION=$(tauri --version)
    echo "✅ Tauri CLI: $TAURI_VERSION"
else
    echo "⚠️  Tauri CLI 未安装，可通过以下命令安装："
    echo "   cargo install tauri-cli"
fi

echo ""

# 检查 Rust 构建目标
echo "🎯 检查 Rust 构建目标..."
if command -v rustup &> /dev/null; then
    TARGETS=$(rustup target list --installed)
    
    if echo "$TARGETS" | grep -q "x86_64-apple-darwin"; then
        echo "✅ x86_64-apple-darwin (macOS Intel)"
    else
        echo "❌ x86_64-apple-darwin (macOS Intel) - 运行: rustup target add x86_64-apple-darwin"
    fi
    
    if echo "$TARGETS" | grep -q "aarch64-apple-darwin"; then
        echo "✅ aarch64-apple-darwin (macOS Apple Silicon)"
    else
        echo "❌ aarch64-apple-darwin (macOS Apple Silicon) - 运行: rustup target add aarch64-apple-darwin"
    fi
    
    if echo "$TARGETS" | grep -q "x86_64-pc-windows-msvc"; then
        echo "✅ x86_64-pc-windows-msvc (Windows)"
    else
        echo "❌ x86_64-pc-windows-msvc (Windows) - 运行: rustup target add x86_64-pc-windows-msvc"
    fi
else
    echo "❌ rustup 未安装"
fi

echo ""

# 检查系统特定依赖
echo "🔧 检查系统依赖..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🍎 macOS 系统检测到"
    if xcode-select -p &> /dev/null; then
        echo "✅ Xcode Command Line Tools 已安装"
    else
        echo "❌ Xcode Command Line Tools 未安装 - 运行: xcode-select --install"
    fi
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
    echo "🪟 Windows 系统检测到"
    echo "⚠️  请确保已安装 Microsoft C++ Build Tools"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "🐧 Linux 系统检测到"
    echo "⚠️  请确保已安装必要的系统依赖 (见 BUILD.md)"
fi

echo ""

# 检查项目依赖
echo "📦 检查项目依赖..."
if [ -f "package.json" ]; then
    echo "✅ package.json 存在"
    if [ -d "node_modules" ]; then
        echo "✅ node_modules 已安装"
    else
        echo "❌ node_modules 未安装 - 运行: npm install"
    fi
else
    echo "❌ package.json 不存在"
fi

if [ -f "src-tauri/Cargo.toml" ]; then
    echo "✅ Cargo.toml 存在"
else
    echo "❌ Cargo.toml 不存在"
fi

echo ""
echo "🎉 环境检查完成！"
echo ""
echo "📋 接下来的步骤："
echo "   1. 安装缺失的依赖"
echo "   2. 运行: npm install"
echo "   3. 运行: make setup 或 ./build-all.sh"
echo "   4. 开始构建: npm run tauri:build"