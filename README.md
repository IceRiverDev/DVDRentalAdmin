# DVD Rental Admin — 前端管理系统

基于 Vue 3 + Element Plus 构建的 DVD 租赁系统可视化管理后台，对接 [DVDRentalSystem](../DVDRentalSystem) FastAPI 后端。

---

## 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | Vue 3 (Composition API + `<script setup>`) | ^3.5 |
| UI 组件库 | Element Plus | ^2.13 |
| 图标 | @element-plus/icons-vue | ^2.3 |
| 路由 | Vue Router 4 | ^4.6 |
| 状态管理 | Pinia | ^3.0 |
| HTTP 客户端 | Axios | ^1.13 |
| 图表 | ECharts + vue-echarts | ^6 / ^8 |
| 工具函数 | VueUse | ^14 |
| 构建工具 | Vite 6 | ^6.4 |

---

## 项目结构

```
DVDRentalAdmin/
├── public/                  # 静态资源
├── src/
│   ├── api/                 # HTTP 请求封装
│   │   ├── request.js       # axios 实例 + 统一错误拦截
│   │   ├── actors.js
│   │   ├── customers.js
│   │   ├── films.js
│   │   ├── inventory.js
│   │   ├── payments.js
│   │   ├── reference.js     # 分类/语言/国家/门店/员工
│   │   └── rentals.js
│   ├── components/
│   │   └── common/
│   │       └── PageCard.vue # 通用卡片容器（含插槽 actions）
│   ├── layouts/
│   │   └── AppLayout.vue    # 整体布局：可折叠侧边栏 + 面包屑顶栏
│   ├── router/
│   │   └── index.js         # 路由配置（全部懒加载）
│   ├── stores/
│   │   └── app.js           # Pinia：侧边栏折叠状态
│   ├── views/
│   │   ├── dashboard/       # 数据总览（统计卡片 + 逾期租借）
│   │   ├── films/           # 影片管理（搜索/过滤/CRUD/详情抽屉）
│   │   ├── actors/          # 演员管理（CRUD + 参演影片抽屉）
│   │   ├── customers/       # 客户管理（CRUD + 租借历史抽屉）
│   │   ├── rentals/         # 租借管理（全部/逾期 Tab + 新建/归还）
│   │   ├── payments/        # 支付管理（汇总卡片 + 明细列表）
│   │   ├── inventory/       # 库存管理（CRUD + 可借库存查询）
│   │   └── reference/       # 基础数据（分类/语言/国家/门店/员工）
│   ├── App.vue
│   ├── main.js
│   └── style.css            # 全局样式 + 滚动条美化
├── .env                     # 环境变量
├── vite.config.js           # Vite 配置（代理 + 路径别名）
└── package.json
```

---

## 快速开始

### 前置条件

- Node.js ≥ 20.19 或 ≥ 22.12（Vite 6 要求）
- DVDRentalSystem 后端服务运行在 `http://localhost:8000`

### 安装依赖

```bash
cd DVDRentalAdmin
npm install
```

### 开发模式

```bash
npm run dev
# 访问 http://localhost:5173
```

> 开发服务器通过 Vite 代理将 `/api/*` 转发至 `http://localhost:8000`，无需处理跨域。

### 生产构建

```bash
npm run build      # 输出到 dist/
npm run preview    # 本地预览构建产物
```

---

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `VITE_API_BASE_URL` | API 基础路径 | `/api/v1` |

**开发环境**（`.env`）使用相对路径 `/api/v1`，请求经 Vite 代理转发，避免跨域：

```ini
VITE_API_BASE_URL=/api/v1
```

**生产部署**时，将前端静态文件与后端部署在同一域名下，或修改为完整 URL 并在后端配置对应的 `ALLOWED_ORIGINS`。

---

## 功能模块

### 📊 数据总览（Dashboard）
- 影片总数、客户总数、租借总数、总收入四项统计卡片
- 支付汇总（总笔数、总收入、平均单笔）
- 逾期未还租借前 10 条实时列表

### 🎬 影片管理（Films）
- 按标题/评级/分类多条件搜索
- 新增、编辑、删除影片
- 详情抽屉：完整信息 + 演员阵容 + 所属分类

### 🎭 演员管理（Actors）
- 按姓名搜索，分页展示
- 新增、编辑、删除演员
- 参演影片抽屉

### 👥 客户管理（Customers）
- 按姓名/邮箱/状态搜索
- 新增、编辑、删除客户
- 租借历史抽屉（最近 50 条）

### 📦 租借管理（Rentals）
- 全部租借 / 逾期未还 Tab 切换
- 新建租借（需指定库存ID、客户ID、员工ID）
- 归还操作（带二次确认）

### 💳 支付管理（Payments）
- 支付汇总统计卡片
- 按客户ID筛选支付记录
- 删除支付记录

### 🗃️ 库存管理（Inventory）
- 按门店筛选库存
- 新增、删除库存
- 可借库存查询抽屉（按影片ID + 门店ID）

### ⚙️ 基础数据（Reference）
- **影片分类**：增删改
- **语言**：增改
- **国家**：只读列表（109 条）
- **门店**：只读列表
- **员工**：在职状态展示

---

## 代理配置

`vite.config.js` 中配置了开发代理：

```js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
  },
}
```

所有 `/api/v1/...` 请求在开发模式下由 Vite dev server 代理转发，生产构建需在 Nginx / 反向代理层配置对应的 proxy_pass。

---

## 设计说明

### 路由切换安全（`onBeforeRouteLeave` 守卫）

部分页面在 `onMounted` 中发起并行异步请求。若用户在请求返回前切换路由，响应式状态更新会在 Vue `<Transition mode="out-in">` 的 leave 动画期间触发重渲染，导致过渡卡死、新页面无法挂载。

**解决方案**：在有并行异步加载的页面使用 `onBeforeRouteLeave`（导航确认时，早于过渡动画）设置 `mounted = false`，异步回调中检查该标志后再更新状态：

```js
let mounted = true
onBeforeRouteLeave(() => { mounted = false })
onBeforeUnmount(() => { mounted = false })

onMounted(async () => {
  try {
    const data = await Promise.all([...])
    if (!mounted) return   // 已离开，放弃更新
    // ...
  } catch (_) {}
})
```

### 全局 Axios 拦截器

`src/api/request.js` 统一处理：
- 成功响应：自动解包 `res.data`，业务代码直接拿数据
- 错误响应：提取 `detail` 字段，通过 `ElMessage.error` 显示，并继续 `Promise.reject`

### Pinia 响应式解构

从 Pinia store 解构响应式状态必须使用 `storeToRefs`，否则会丢失响应性：

```js
// ✅ 正确
const { collapsed } = storeToRefs(store)
const { toggleSidebar } = store

// ❌ 错误（collapsed 失去响应性）
const { collapsed, toggleSidebar } = store
```

---

## 启动两个服务（快速参考）

```bash
# 后端（DVDRentalSystem 目录）
uvicorn app.main:app --host 0.0.0.0 --port 8000

# 前端（本目录）
npm run dev
```

访问 **http://localhost:5173** 开始使用。

---

## 容器化部署（Docker）

### 文件结构

```
DVDRentalAdmin/
├── Dockerfile       # 多阶段构建：node:20-alpine 编译 + nginx:alpine 运行
├── .dockerignore
└── nginx.conf       # SPA fallback + /api 反向代理到 backend 服务
```

### 单独构建前端镜像

```bash
cd DVDRentalAdmin

docker build -t dvdrental-frontend:latest .

# 运行（backend 服务需已启动并可通过 host.docker.internal:8000 访问）
docker run -d -p 80:80 dvdrental-frontend:latest
```

### 推荐：通过 docker compose 整体编排

完整的编排配置在后端项目中：

```bash
cd DVDRentalSystem

# 构建并启动全部服务（PostgreSQL + 后端 + 前端）
docker compose up -d --build

# 访问前端
open http://localhost

# 访问后端 API 文档
open http://localhost:8000/docs
```

详细说明见 [DVDRentalSystem/README.md](../DVDRentalSystem/README.md#容器化部署docker)。

### nginx.conf 说明

| 配置项 | 说明 |
|--------|------|
| `try_files $uri $uri/ /index.html` | Vue Router history 模式 SPA fallback |
| `proxy_pass http://backend:8000` | `/api/*` 请求转发到后端容器（docker compose 服务名） |
| `expires 1y; immutable` | JS/CSS 等静态资源强缓存（Vite 生成的文件名含 hash） |
| `gzip on` | 开启响应压缩，减少传输体积 |

