# GEMINI.md

## 项目概览
**aimail-ui**是一个现代化的 Web 应用程序，定位为“邮箱智能体”（Email Intelligent Agent）。它提供了一个全面的界面，用于管理电子邮件、监控特定账户、设置过滤规则，并利用 AI 实现自动回复。该项目专注于提供简洁、响应式的 UI 和高效的数据管理。

### 核心技术栈
- **框架：** [Vue 3](https://vuejs.org/) (使用 `<script setup>` 的组合式 API)
- **构建工具：** [Vite](https://vitejs.dev/)
- **UI 组件库：** [Element Plus](https://element-plus.org/)
- **状态管理：** [Pinia](https://pinia.vuejs.org/)
- **路由：** [Vue Router 4](https://router.vuejs.org/)
- **HTTP 客户端：** [Axios](https://axios-http.com/)
- **数据可视化：** [ECharts](https://echarts.apache.org/) & [vue-echarts](https://github.com/ecomfe/vue-echarts)
- **代码规范与格式化：** ESLint, Prettier, 以及 Oxlint

## 项目结构
- `src/apis/`: 模块化的 API 服务定义（用户、收件箱、设置、仪表盘）。
- `src/views/`: 页面组件，包括主仪表盘结构的 `Layout.vue` 以及 `Inbox.vue`、`Dashboard.vue` 和 `login.vue` 等具体页面。
- `src/router/`: 导航配置和路由守卫。
- `src/utils/`: 工具函数，特别是用于全局 Axios 拦截器的 `request.js`。
- `src/public/`: 静态资源，如项目 Logo。
- `scripts/`: 配置文件（如 Nginx 或服务配置）。

## 关键功能
- **仪表盘：** 使用 ECharts 可视化展示邮件统计数据。
- **收件箱：** 功能完善的邮件管理界面。
- **AI 自动回复：** 在布局中集成了开关，用于开启/关闭 AI 驱动的邮件自动回复。
- **邮件监控：** 用于追踪和监控特定邮箱账户的工具。
- **过滤规则：** 可配置的自动化邮件处理规则。
- **用户管理：** 包含基础身份验证检查的登录和注册流程。

## 开发指南

### 环境准备
- **Node.js:** `^20.19.0` 或 `>=22.12.0` (详见 `package.json`)
- **包管理器:** `pnpm` (依赖项中使用的是 `^10.33.0` 版本)

### 安装
```bash
npm install
# 或者
pnpm install
```

### 本地开发运行
```bash
npm run dev
```
服务器将运行在 `http://localhost:5173`。默认情况下，API 请求会通过代理转发至 `https://mail.qtoken.vip/`（详见 `vite.config.js`）。

### 生产环境构建
```bash
npm run build
```

### 代码校验与格式化
```bash
# 运行所有校验（oxlint 和 eslint）
npm run lint

# 使用 Prettier 格式化源码
npm run format
```

## 开发规范
- **组件风格：** Vue 组件统一使用 `<script setup>` 语法。
- **样式：** 优先使用 `<style scoped>` 中的原生 CSS 或 Element Plus 的设计令牌（Design Tokens）。
- **API 请求：** 始终使用中心化的 `src/utils/request.js` 实例。新的 API 端点应在 `src/apis/` 下定义。
- **状态管理：** 使用 Pinia 进行跨组件的状态管理。
- **图标：** 使用 `@element-plus/icons-vue` 组件。

## 部署
项目提供了 `Dockerfile` 用于容器化部署。Nginx 配置文件可在 `scripts/` 目录中找到。

## 前端版本号获取机制
为了在 UI 界面展示当前部署的版本（Commit ID 或 Tag），系统利用了 Vite 的构建时注入功能：
1. **注入**：`build_and_deploy.sh` 执行 `docker build` 时通过 `--build-arg APP_VERSION=$TAG` 传入版本号。
2. **传递**：前端 `Dockerfile` 中定义 `ARG APP_VERSION` 并将其导出为环境变量 `ENV VITE_APP_VERSION=$APP_VERSION`。
3. **获取**：前端代码通过 `import.meta.env.VITE_APP_VERSION` 在构建阶段将版本号固化到静态资源中，从而在页面上显示。