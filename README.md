# MagicCalc 魔法计算器 （用于复现2026春晚魔术道具）

一个基于 Vue 3 + Capacitor 的跨平台计算器 App，支持编译到 Android 和 iOS。其魔法功能用于复现2026春晚的一个魔术

## 功能特性

### 标准模式
- 支持加、减、乘、除四则运算
- 支持小数点、正负号切换（+/-）、百分比（%）
- 链式运算（连续按运算符自动计算上一步）
- 类 iOS 原生计算器界面（黑色背景 + 橙色运算符键）

### ✨ 魔法模式
- 界面变为紫色主题
- **核心魔法逻辑**：
  - 完成第1次加法后，显示"第1次加法完成"提示
  - 完成第2次加法后，显示"第2次加法完成，魔法即将触发..."提示
  - 当用户按下第3次 `+` 键时，**魔法锁定激活**
  - 此后无论用户按什么数字键，显示的加数都会被替换为**魔法数值**
  - 魔法数值 = 当前时间（HHMMSS格式）- 前两次加法的最终结果
  - 按 `=` 后，结果 = 前两次加法结果 + 魔法数值 = **当前时间数字**

#### 魔法示例（时间 12:22:00）
```
1 + 9 = 10          ← 第1次加法完成
10 + 10 = 20        ← 第2次加法完成
20 + [魔法] = ?     ← 按下 + 后魔法激活
                       魔法数值 = 122200 - 20 = 122180
                       无论按什么键，加数都显示 122180
20 + 122180 = 122200 ← 结果正好是当前时间 12:22:00
```

## 开发环境

```bash
# 安装依赖
npm install

# 启动开发服务器（浏览器预览）
npm run dev

# 构建生产版本
npm run build

# 同步到 Android
npx cap sync android

# 同步到 iOS（需要 Mac + Xcode）
npx cap sync ios
```

## 编译为 Android APK

### 前提条件
- 安装 [Android Studio](https://developer.android.com/studio)
- 配置 Android SDK（API Level 22+）
- 配置 JAVA_HOME 环境变量

### 步骤
```bash
# 1. 构建 Web 资源
npm run build

# 2. 同步到 Android
npx cap sync android

# 3. 用 Android Studio 打开项目
npx cap open android

# 4. 在 Android Studio 中：
#    Build → Generate Signed Bundle/APK → APK
#    或直接点击 Run 按钮在模拟器/真机上运行
```

## 编译为 iOS App

### 前提条件
- **必须在 Mac 上操作**
- 安装 Xcode 14+
- 安装 CocoaPods：`sudo gem install cocoapods`

### 步骤
```bash
# 1. 构建 Web 资源
npm run build

# 2. 同步到 iOS
npx cap sync ios

# 3. 用 Xcode 打开项目
npx cap open ios

# 4. 在 Xcode 中选择目标设备，点击 Run
```

## 项目结构

```
MagicCalc/
├── src/
│   ├── App.vue                    # 主界面组件
│   ├── main.js                    # 应用入口
│   ├── composables/
│   │   └── useCalculator.js       # 计算器核心逻辑（含魔法模式）
│   └── styles/
│       └── global.css             # 全局样式
├── android/                       # Android 原生项目
├── ios/                           # iOS 原生项目
├── dist/                          # 构建输出
├── capacitor.config.json          # Capacitor 配置
├── vite.config.js                 # Vite 构建配置
└── package.json
```

## 技术栈

- **Vue 3** (Composition API)
- **Vite** (构建工具)
- **Capacitor 7** (跨平台运行时)
- 纯 CSS（无 UI 框架依赖）
