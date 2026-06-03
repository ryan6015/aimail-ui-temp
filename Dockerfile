# =========== 第一阶段：构建环境 ===========
FROM node:20.19.0 AS build-stage

WORKDIR /app

# 复制 package.json
COPY package*.json ./

# 设置 npm 淘宝/阿里云镜像
RUN npm config set registry https://registry.npmmirror.com

# 安装依赖
RUN npm install

# 复制源代码
COPY . .

# 接收构建参数：版本号
ARG APP_VERSION=unknown
# 设置为环境变量，以便构建工具（如 Vite/Webpack）可以读取它
# 如果使用 Vite，通常需要 VITE_ 前缀，这里同时设置两个
ENV APP_VERSION=${APP_VERSION}
ENV VITE_APP_VERSION=${APP_VERSION}

# 执行构建 (生成 dist 目录)
RUN npm run build

# =========== 第二阶段：运行环境 (Nginx) ===========
FROM nginx:stable-alpine AS production-stage

# 接收构建参数并转为运行时环境变量
ARG APP_VERSION=unknown
ENV APP_VERSION=${APP_VERSION}

# 从第一阶段复制构建好的 dist 目录到 Nginx 默认目录
COPY --from=build-stage /app/dist /usr/share/nginx/html

# 这一步不需要 CMD，Nginx 镜像自带启动命令