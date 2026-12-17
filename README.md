# 代码西行记

第 19 届中国大学生计算机设计大赛获奖作品：
- **全国赛 · 三等奖**
- **山东省级赛 · 一等奖**

## 技术栈

- **前端（`client/`）**：React 18、TypeScript、Vite、Tailwind CSS、React Router、TanStack Query、Monaco Editor、ReactFlow、Recharts
- **后端（`server/`）**：Node.js、Express、TypeScript、Prisma ORM、SQLite、JWT 认证、Zod 校验、DeepSeek API 接入

## 目录结构

```text
.
├── client/   # 前端应用（Vite + React + TypeScript）
└── server/   # 后端服务（Express + Prisma + SQLite）
```

## 本地启动

环境要求：Node.js 18 或 20 LTS。

### 1. 配置并启动后端

```bash
cd server
cp .env.example .env
# 按需填写 .env 中的 JWT_SECRET 与 DEEPSEEK_API_KEY
npm install
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
npm run dev
```

后端默认运行在 `http://localhost:4000`。

### 2. 启动前端

新开一个终端窗口：

```bash
cd client
npm install
npm run dev
```

前端默认运行在 `http://localhost:5173`（登录页 `http://localhost:5173/login`）。

## 说明

本仓库仅包含脱敏后的项目源代码与环境示例文件（`.env.example`），不包含本地密钥、数据库文件与演示视频。
