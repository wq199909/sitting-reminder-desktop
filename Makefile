# 久坐喝水提醒桌面应用 - Makefile
# 支持构建 macOS x86、macOS ARM、Windows 三种目标平台

.PHONY: help setup setup-env check-env build-frontend build-mac-x86 build-mac-arm build-windows build-all clean dev info

# 默认目标
help:
	@echo "久坐喝水提醒桌面应用 - 构建命令"
	@echo ""
	@echo "可用命令："
	@echo "  setup-env      - 完整设置开发环境（包括安装 Rust、Tauri CLI 等）"
	@echo "  setup          - 设置开发环境和依赖（假设已安装 Rust）"
	@echo "  check-env      - 检查开发环境状态"
	@echo "  dev            - 启动开发模式"
	@echo "  build-frontend - 构建前端资源"
	@echo "  build-mac-x86  - 构建 macOS x86_64 版本"
	@echo "  build-mac-arm  - 构建 macOS ARM64 版本"
	@echo "  build-windows  - 构建 Windows 版本"
	@echo "  build-all      - 构建所有平台版本"
	@echo "  clean          - 清理构建产物"
	@echo "  info           - 显示构建产物信息"
	@echo "  help           - 显示此帮助信息"

# 完整设置开发环境
setup-env:
	@echo "🔧 完整设置开发环境..."
	./scripts/setup-env.sh

# 检查开发环境
check-env:
	@echo "🔍 检查开发环境..."
	./scripts/check-env.sh

# 设置开发环境
setup:
	@echo "🔧 设置开发环境..."
	@echo "📦 安装前端依赖..."
	npm install
	@echo "🎯 添加 Rust 构建目标..."
	rustup target add x86_64-apple-darwin
	rustup target add aarch64-apple-darwin
	rustup target add x86_64-pc-windows-msvc
	@echo "✅ 开发环境设置完成"

# 启动开发模式
dev:
	@echo "🚀 启动开发模式..."
	npm run tauri:dev

# 构建前端资源
build-frontend:
	@echo "🏗️  构建前端资源..."
	npm run build

# 构建 macOS x86 版本
build-mac-x86: build-frontend
	@echo "🍎 构建 macOS x86_64 版本..."
	npm run tauri:build:mac-x86
	@echo "✅ macOS x86_64 构建完成"

# 构建 macOS ARM 版本
build-mac-arm: build-frontend
	@echo "🍎 构建 macOS ARM64 版本..."
	npm run tauri:build:mac-arm
	@echo "✅ macOS ARM64 构建完成"

# 构建 Windows 版本
build-windows: build-frontend
	@echo "🪟 构建 Windows 版本..."
	npm run tauri:build:windows
	@echo "✅ Windows 构建完成"

# 构建所有平台版本
build-all: build-frontend
	@echo "🚀 构建所有平台版本..."
	npm run tauri:build:all
	@echo "🎉 所有平台构建完成！"
	@echo ""
	@echo "📦 构建产物位置："
	@echo "   src-tauri/target/x86_64-apple-darwin/release/bundle/"
	@echo "   src-tauri/target/aarch64-apple-darwin/release/bundle/"
	@echo "   src-tauri/target/x86_64-pc-windows-msvc/release/bundle/"

# 清理构建产物
clean:
	@echo "🧹 清理构建产物..."
	rm -rf dist/
	rm -rf src-tauri/target/
	@echo "✅ 清理完成"

# 显示构建产物信息
info:
	@echo "📊 构建产物信息："
	@echo ""
	@if [ -d "src-tauri/target/x86_64-apple-darwin/release/bundle" ]; then \
		echo "🍎 macOS x86_64:"; \
		ls -la src-tauri/target/x86_64-apple-darwin/release/bundle/; \
		echo ""; \
	fi
	@if [ -d "src-tauri/target/aarch64-apple-darwin/release/bundle" ]; then \
		echo "🍎 macOS ARM64:"; \
		ls -la src-tauri/target/aarch64-apple-darwin/release/bundle/; \
		echo ""; \
	fi
	@if [ -d "src-tauri/target/x86_64-pc-windows-msvc/release/bundle" ]; then \
		echo "🪟 Windows:"; \
		ls -la src-tauri/target/x86_64-pc-windows-msvc/release/bundle/; \
		echo ""; \
	fi