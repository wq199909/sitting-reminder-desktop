#!/bin/bash

# 版本管理脚本
# 自动更新 package.json, Cargo.toml, tauri.conf.json 中的版本号

set -e

VERSION=$1

if [ -z "$VERSION" ]; then
    echo "❌ 请提供版本号"
    echo "用法: $0 <version>"
    echo "示例: $0 1.0.1"
    exit 1
fi

# 验证版本号格式 (基本的语义版本)
if ! [[ $VERSION =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo "❌ 版本号格式错误，请使用语义版本格式 (例如: 1.0.1)"
    exit 1
fi

echo "🔄 更新版本号到 $VERSION..."

# 更新 package.json
echo "📦 更新 package.json..."
sed -i.bak "s/\"version\": \".*\"/\"version\": \"$VERSION\"/" package.json
rm -f package.json.bak

# 更新 Cargo.toml
echo "🦀 更新 src-tauri/Cargo.toml..."
sed -i.bak "s/version = \".*\"/version = \"$VERSION\"/" src-tauri/Cargo.toml
rm -f src-tauri/Cargo.toml.bak

# 更新 tauri.conf.json
echo "⚙️  更新 src-tauri/tauri.conf.json..."
sed -i.bak "s/\"version\": \".*\"/\"version\": \"$VERSION\"/" src-tauri/tauri.conf.json
rm -f src-tauri/tauri.conf.json.bak

echo "✅ 版本号更新完成！"
echo ""
echo "📋 更新的文件："
echo "   - package.json"
echo "   - src-tauri/Cargo.toml" 
echo "   - src-tauri/tauri.conf.json"
echo ""
echo "🏷️  下一步："
echo "   1. 检查更改: git diff"
echo "   2. 提交更改: git add . && git commit -m \"chore: bump version to $VERSION\""
echo "   3. 创建标签: git tag v$VERSION"
echo "   4. 推送更改: git push origin main --tags"