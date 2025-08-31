# 久坐喝水提醒桌面应用

一个基于 Tauri 的轻量级桌面应用，帮助你保持健康的工作习惯。支持 macOS 和 Windows。

## 🎯 功能特点

1. **久坐提醒**：可自定义间隔时间（15分钟-8小时）
2. **喝水提醒**：可自定义间隔时间（15分钟-8小时）
3. **系统通知**：原生系统通知，无需浏览器权限
4. **系统托盘**：可最小化到系统托盘后台运行
5. **轻量级**：基于 Tauri，比 Electron 轻量 90% 以上
6. **跨平台**：支持 macOS 和 Windows

## 🛠 技术栈

- **前端**: React + TypeScript + Tailwind CSS
- **后端**: Rust + Tauri
- **通知**: 系统原生通知 API
- **存储**: 本地文件存储

## 📦 下载使用

**直接下载使用**：如果您只想使用应用而不进行开发，可以直接下载预编译版本：

📁 **发布包位置**：`发布包/久坐喝水提醒_v1.0.0/`

### 选择您的平台版本

🍎 **macOS 用户**：
- Intel Mac → `久坐喝水提醒_1.0.0_x64.dmg` (2.5MB)
- Apple Silicon Mac → `久坐喝水提醒_1.0.0_aarch64.dmg` (2.4MB)

🪟 **Windows 用户**：
- Windows 10/11 64位 → `久坐喝水提醒_1.0.0_x64.exe` + `WebView2Loader.dll` (19.4MB)

📖 **详细说明**：发布包内包含完整的安装指南和使用说明，请查看 `README.md` 和 `下载指南.md`

---

## 🚀 开发环境设置

### 前置条件

1. **Node.js** (>= 16.0.0)
2. **Rust** (>= 1.60.0)
3. **系统依赖**:
   - macOS: 需要 Xcode Command Line Tools
   - Windows: 需要 Microsoft C++ Build Tools

### 安装依赖

```bash
# 安装前端依赖
npm install

# 安装 Tauri CLI (如果还没有安装)
cargo install tauri-cli
```

### 开发模式

```bash
# 启动开发服务器
npm run tauri:dev
```

第一次运行会比较慢，因为需要编译 Rust 代码。

### 构建应用

#### 构建当前平台
```bash
# 构建生产版本
npm run tauri:build
```

#### 多平台构建

支持构建 macOS x86、macOS ARM、Windows 三种目标平台：

```bash
# 构建特定平台
npm run tauri:build:mac-x86    # macOS Intel
npm run tauri:build:mac-arm    # macOS Apple Silicon  
npm run tauri:build:windows    # Windows

# 构建所有平台
npm run tauri:build:all
```

或使用构建脚本：
```bash
# macOS/Linux 用户
./build-all.sh all

# Windows 用户
.\build-all.ps1 -Target all

# 使用 Makefile
make build-all
```

📝 详细的多平台构建指南请参考 [BUILD.md](BUILD.md)

构建完成后，可执行文件会在 `src-tauri/target/*/release/bundle/` 目录中。

## 📦 项目结构

```
sitting-reminder-desktop/
├── src/                    # 前端源码
│   ├── components/         # React 组件
│   ├── hooks/             # 自定义 Hooks
│   ├── utils/             # 工具函数
│   ├── App.tsx            # 主应用组件
│   └── main.tsx           # 应用入口
├── src-tauri/             # Tauri 后端
│   ├── src/               # Rust 源码
│   ├── icons/             # 应用图标
│   ├── Cargo.toml         # Rust 依赖配置
│   └── tauri.conf.json    # Tauri 配置
├── 发布包/                 # 预编译版本
│   └── 久坐喝水提醒_v1.0.0/ # v1.0.0 发布包
├── package.json           # 前端依赖配置
└── vite.config.ts         # Vite 构建配置
```

## ⚙️ 配置说明

### Tauri 配置 (`src-tauri/tauri.conf.json`)

- **权限控制**: 只开启必要的 API 权限
- **窗口设置**: 自定义窗口大小和行为
- **系统托盘**: 配置托盘图标和菜单
- **通知权限**: 启用系统原生通知

### 核心功能

1. **计时器逻辑** (`src/hooks/useTimer.ts`)
   - 页面可见性处理
   - 防止内存泄漏
   - 自动重置计时器

2. **通知系统** (`src/utils/notifications.ts`)
   - Tauri 原生通知 API
   - 随机提醒文案
   - 错误处理

3. **数据持久化** (`src/utils/storage.ts`)
   - 本地文件存储
   - 设置自动保存

## 🎨 自定义

### 修改提醒文案

编辑 `src/utils/notifications.ts` 中的提醒数组：

```typescript
export const getSittingReminders = (): string[] => [
  '起来走走吧，别让腰椎替你加班！🚶‍♂️',
  // 添加你的自定义文案
];
```

### 修改应用图标

替换 `src-tauri/icons/` 目录中的图标文件：

- `32x32.png` - 32x32 像素
- `128x128.png` - 128x128 像素
- `icon.ico` - Windows 图标
- `icon.icns` - macOS 图标

### 修改窗口设置

编辑 `src-tauri/tauri.conf.json` 中的 `windows` 配置。

## 🔧 故障排除

### 常见问题

1. **Rust 编译失败**
   - 确保 Rust 版本 >= 1.60.0
   - 运行 `rustup update` 更新 Rust

2. **首次启动慢**
   - 正常现象，Rust 代码需要编译
   - 后续启动会快很多

3. **通知不显示**
   - 检查系统通知权限设置
   - macOS: 系统偏好设置 > 通知
   - Windows: 设置 > 系统 > 通知

4. **系统托盘不显示**
   - 某些 Linux 环境可能不支持
   - Windows/macOS 支持良好

### 性能优化

- **内存占用**: 通常 < 30MB
- **CPU 占用**: 待机时 < 0.1%
- **磁盘空间**: 安装包 < 10MB

## 📱 使用说明

1. **启动应用**: 双击图标或从命令行启动
2. **开始计时**: 点击"开始"按钮
3. **自定义设置**: 点击"设置"按钮调整间隔
4. **最小化**: 点击"托盘"按钮最小化到系统托盘
5. **退出**: 右键托盘图标选择"退出"

## 🚀 部署和分发

### 构建发布版本

```bash
npm run tauri:build
```

### 分发文件

- **macOS**: `.app` 文件或 `.dmg` 安装包
- **Windows**: `.exe` 文件或 `.msi` 安装包

### 代码签名 (可选)

生产环境建议对应用进行代码签名，以避免安全警告。

## 📄 许可证

MIT License

## 🙏 致谢

- [Tauri](https://tauri.app/) - 轻量级桌面应用框架
- [React](https://reactjs.org/) - 前端框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架