# 多平台构建指南

## 支持的平台

久坐喝水提醒桌面应用支持以下三个平台的构建：

- **macOS x86_64** (Intel Mac)
- **macOS aarch64** (Apple Silicon Mac)  
- **Windows x86_64**

## 快速开始

### 方法一：使用 npm 脚本

```bash
# 构建特定平台
npm run tauri:build:mac-x86    # macOS Intel
npm run tauri:build:mac-arm    # macOS Apple Silicon  
npm run tauri:build:windows    # Windows

# 构建所有平台（需要在对应系统上运行）
npm run tauri:build:all
```

### 方法二：使用构建脚本

**macOS/Linux 用户：**
```bash
# 给脚本添加执行权限
chmod +x build-all.sh

# 构建特定平台
./build-all.sh mac-x86
./build-all.sh mac-arm  
./build-all.sh windows
./build-all.sh all
```

**Windows 用户：**
```powershell
# 构建特定平台
.\build-all.ps1 -Target windows
.\build-all.ps1 -Target mac-x86
.\build-all.ps1 -Target mac-arm
.\build-all.ps1 -Target all
```

### 方法三：使用 Makefile

```bash
# 设置开发环境
make setup

# 构建特定平台
make build-mac-x86
make build-mac-arm
make build-windows

# 构建所有平台
make build-all

# 查看帮助
make help
```

## 构建环境要求

### 基础依赖

- **Node.js** >= 16.0.0
- **Rust** >= 1.60.0
- **Tauri CLI** (会自动安装)

### 平台特定依赖

#### macOS
```bash
# 安装 Xcode Command Line Tools
xcode-select --install

# 添加 Rust 构建目标
rustup target add x86_64-apple-darwin
rustup target add aarch64-apple-darwin
```

#### Windows
```bash
# 安装 Microsoft C++ Build Tools
# 下载地址: https://visualstudio.microsoft.com/visual-cpp-build-tools/

# 添加 Rust 构建目标
rustup target add x86_64-pc-windows-msvc
```

#### Linux (可选)
```bash
# Ubuntu/Debian
sudo apt-get install libgtk-3-dev libwebkit2gtk-4.0-dev libappindicator3-dev librsvg2-dev patchelf

# 添加构建目标
rustup target add x86_64-unknown-linux-gnu
```

## 构建产物

构建完成后，产物位于以下目录：

```
src-tauri/target/
├── x86_64-apple-darwin/release/bundle/
│   ├── dmg/                 # macOS 安装包
│   └── macos/               # macOS 应用包
├── aarch64-apple-darwin/release/bundle/
│   ├── dmg/                 # macOS 安装包
│   └── macos/               # macOS 应用包
└── x86_64-pc-windows-msvc/release/bundle/
    ├── msi/                 # Windows 安装包 (MSI)
    └── nsis/                # Windows 安装包 (NSIS)
```

### 包体大小

- **macOS (.app/.dmg)**: 约 8-12MB
- **Windows (.exe/.msi)**: 约 6-10MB
- **运行时内存占用**: ~30MB

## 交叉编译说明

### 在 macOS 上构建

- ✅ macOS x86_64：原生支持
- ✅ macOS aarch64：原生支持  
- ⚠️ Windows：需要额外配置

### 在 Windows 上构建

- ✅ Windows x86_64：原生支持
- ❌ macOS：不支持交叉编译

### 在 Linux 上构建

- ✅ Linux：原生支持
- ⚠️ Windows：需要额外配置
- ❌ macOS：不支持交叉编译

## CI/CD 自动构建

项目包含 GitHub Actions 配置文件 (`.github/workflows/build.yml`)，支持：

- 自动多平台构建
- 发布到 GitHub Releases
- 构建产物自动上传

### 触发构建

1. **创建 Git Tag:**
```bash
git tag v1.0.0
git push origin v1.0.0
```

2. **手动触发:**
在 GitHub 仓库的 Actions 页面手动运行工作流

## 故障排除

### 常见问题

1. **Rust 构建目标未安装**
```bash
error: the 'x86_64-apple-darwin' target may not be installed
```
解决方案：`rustup target add x86_64-apple-darwin`

2. **Windows 交叉编译失败**
```bash
error: linker `x86_64-w64-mingw32-gcc` not found
```
解决方案：在 Windows 系统上构建，或配置交叉编译工具链

3. **macOS 代码签名问题**
```bash
error: The specified item could not be found in the keychain
```
解决方案：配置开发者证书或在 `tauri.conf.json` 中设置 `signingIdentity: null`

### 性能优化

1. **减少构建时间**
```bash
# 使用 Rust 缓存
export CARGO_TARGET_DIR=~/.cargo-target-cache

# 并行构建
export CARGO_BUILD_JOBS=4
```

2. **减少包体大小**
在 `Cargo.toml` 中添加：
```toml
[profile.release]
lto = true
codegen-units = 1
panic = "abort"
strip = true
```

## 版本发布

### 发布流程

1. 更新版本号
2. 更新 CHANGELOG.md
3. 创建 Git Tag
4. 推送到远程仓库
5. GitHub Actions 自动构建和发布

### 版本号管理

需要同时更新以下文件中的版本号：
- `package.json`
- `src-tauri/Cargo.toml`
- `src-tauri/tauri.conf.json`

### 自动化版本管理

可以使用脚本自动更新版本号：
```bash
# 示例：更新到版本 1.0.1
npm version 1.0.1
# 或者
./scripts/update-version.sh 1.0.1
```

## 参考资源

- [Tauri 官方文档](https://tauri.app/zh/)
- [Rust 交叉编译指南](https://rust-lang.github.io/rustup/cross-compilation.html)
- [GitHub Actions 文档](https://docs.github.com/en/actions)