# 2026 山西行攻略手册（安全托管版）

团内共享网页。AI「文文」通过 **Vercel 云函数** 调用 DeepSeek，**API Key 不出现在网页源码里**。

## 你要发给大家的链接

部署完成后，Vercel 会给你一个类似：

`https://xxxx.vercel.app`

**把这个网址发到微信群即可**（手机浏览器直接打开）。

---

## 一次性部署（约 10 分钟）

### 第 1 步：在 GitHub 新建仓库

1. 打开 https://github.com/new  
2. 登录账号：`xiezhufei0910-ctrl`  
3. Repository name 填：`shanxi-2026`（随便起名也可以）  
4. 选 **Public**（给 Vercel 免费部署最省事）  
5. **不要**勾选 “Add a README”  
6. 点 **Create repository**

### 第 2 步：把本文件夹上传到仓库

在刚创建好的仓库页面，点 **uploading an existing file**，把下面这些拖进去上传：

- `index.html`
- `api/` 文件夹（里面的 `chat.js`）
- `README.md`
- `.gitignore`
- `.env.example`

（`山西行攻略.html` 是本地备份，可传可不传；**不要上传** `.env`、Word、PDF）

然后点 **Commit changes**。

> 更熟练的话也可用 Git 命令行推送，效果一样。

### 第 3 步：用 Vercel 一键部署

1. 打开 https://vercel.com ，用 **GitHub 账号登录**（选 `xiezhufei0910-ctrl`）  
2. 点 **Add New… → Project**  
3. 导入刚才的仓库 `shanxi-2026`  
4. 直接点 **Deploy**（Framework 保持默认即可）  
5. 部署成功后进入项目 → **Settings → Environment Variables**  
6. 新增：
   - Name：`DEEPSEEK_API_KEY`
   - Value：你的 DeepSeek Key（`sk-...`）
   - 环境全勾选（Production / Preview / Development）  
7. 保存后，去 **Deployments**，对最新一次点 **⋯ → Redeploy**（让环境变量生效）

### 第 4 步：发群

打开 Vercel 项目顶部的域名（如 `https://shanxi-2026.vercel.app`），手机试一下「文文」能回答，再把链接发给大家。

---

## 安全提醒（强烈建议做）

1. **DeepSeek 控制台给这个 Key 设置消费上限**，防止异常刷量。  
2. Key **只填在 Vercel 环境变量**，不要写进网页、不要发到微信。  
3. 若 Key 曾经写进过网页源码并分享过，建议在 DeepSeek 后台 **重置/作废旧 Key**，换新 Key 填到 Vercel。

## 本地打开说明

双击打开 `山西行攻略.html` / `index.html` 时，行程、清单、视频都能看；  
AI 云端接口只有部署到 Vercel 后才可用（本地无 Key 时会自动降级为离线问答）。
