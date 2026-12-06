# dsh-video-to-doc

> **仅用于处理你本人拥有、已获授权，或依法可以合理使用的内容。** 请遵守各平台用户协议和著作权规定；本插件不提供 DRM 规避、去水印、批量搬运或自动巡检能力，一次只处理一条。本项目免费、非商业，请勿用于收费下载/采集服务。

DeepSeek Harness 插件：左侧栏「视频逐字稿提取」，把抖音、小红书、B站、今日头条的短视频或本地录屏，转成**带时间戳的 Markdown 逐字稿**。

- 自带精简引擎：首次在面板里准备一次，之后全部本机运行；
- 提取本身 **0 token**：下载、ffmpeg、Whisper/SenseVoice、Markdown 都不经过大模型；
- 保留口语和重复，只断句加标点；一句一个时间戳；
- 固定脚本、argv 参数、同源鉴权；数据目录不随包发布。

## 环境要求

- Windows 10/11（首版仅支持 Windows）；
- DSH `>= 0.2.1-rc.5 < 0.3.0`；
- Python 3.11+；
- 首次准备需要网络下载依赖和模型，磁盘预留约 2GB；
- 抖音需要本机安装 Edge。

## 安装

在 DSH 的 **插件 → 添加插件** 里安装：

- 从 npm：输入包名 `dsh-video-to-doc`；
- 或选择本目录做本地安装。

安装后如提示重启，重启 DSH；左侧栏会出现「视频逐字稿提取」。

## 首次准备

1. 点左侧栏「视频逐字稿提取」；
2. 顶部点「准备引擎」，选择模型：
   - **Whisper**：约 1.5GB，质量优先；
   - **SenseVoice**：约 230MB，速度快；
3. 等待依赖和模型下载完成（5–15 分钟）；
4. 状态变成「引擎就绪」后即可使用。

插件会在 `~\.dsh-video-to-doc\venv` 建独立 Python 环境，不动系统 Python；ffmpeg 由 `imageio-ffmpeg` 提供。

## 使用

1. 把视频链接或整段分享文案粘进输入框（会自动取出链接和标题）；本地录屏填完整路径；
2. 标题不用填：插件会自动生成 `平台-标题`（本地为 `本地-文件名`），并显示在成品顶部；B站分多讲时填「第几讲」；
3. 点「开始提取」，看四个阶段跑完；
4. 完成后预览；需要校对时点「在对话中复核」，把复核指令填进新对话草稿。

## 平台

| 平台 | 支持 | 前提 |
|---|---|---|
| B站 | 直贴链接 | 无 |
| 今日头条 | 直贴链接 | 无 |
| 小红书 | 需 cookie | `cookies\xhs.txt` |
| 抖音 | 需 cookie + Edge | `cookies\douyin.json` |
| 本地录屏 | 直接选文件 | 无 |
| 微信视频号 | 不支持 | 只能录屏后当本地文件 |

> 抖音/小红书需要登录态，属于实验性功能；仅用于你有权访问的内容，平台可能限制或变更。若收到平台或权利人的合理投诉，对应适配器会被移除。

cookie 一次性设置：Edge 安装 J2TEAM Cookies → 打开视频页 → Export JSON → 放进数据目录 `cookies\`。抖音用 JSON；小红书先用 `engine\json2netscape.py` 转 Netscape 格式。一般能用几周。

## 数据与隐私

默认数据目录 `~\.dsh-video-to-doc\`：

```
venv\      独立 Python 环境
models\    Whisper / SenseVoice 模型
work\      中间音频、wav、转写 JSON
output\    成品 .md
cookies\   平台 cookie
logs\      失败日志
```

- 音频、转写、cookie 只在本机，不上传；
- 只有下载视频时访问对应平台，下载模型时访问 Hugging Face 镜像；
- 不收集遥测，不读取数据目录之外的文件（你选择的本地视频除外）；
- 数据目录不随 npm 包发布，卸载插件后可手动删除。

## 配置

`cordis.patch.yml` 的 `config`：

```yaml
- insert:
    - id: video-to-doc
      name: 'dsh-video-to-doc'
      config:
        dataDir: ''       # 留空用 ~\.dsh-video-to-doc
        pythonPath: ''    # 留空自动检测
        hfEndpoint: 'https://hf-mirror.com'
        pipIndex: 'https://pypi.tuna.tsinghua.edu.cn/simple'
```

准备完成后，如果还想加装另一个模型，在「数据目录与高级设置」里点「准备 / 更换模型」即可，不用重装插件。

## 排错

- **「需要准备」**：点「准备引擎」；检查 Python 3.11+ 是否安装。
- **下载失败**：换 `hfEndpoint` 为 `https://huggingface.co`，或配置 `pipIndex` 镜像。
- **抖音失败**：确认 Edge 可启动，重新导出 `cookies\douyin.json`。
- **小红书跳登录**：重新导出 `cookies\xhs.txt`。
- 完整日志在数据目录 `logs\`。

## 开发

无构建步骤：

```powershell
node --check index.js
node --check client.js
npm test
npm pack --dry-run
```

引擎在 `engine\`，纯 Python；`requirements.txt` 由首次准备安装到数据目录的 venv。

## 合规与免责

- [使用声明](DISCLAIMER.md)：只处理你有权处理的内容；遵守平台条款与著作权；不规避 DRM；与平台无关联。
- [隐私说明](PRIVACY.md)：不收集遥测；数据在本机；cookie 是明文凭据；成功后删除下载的中间音视频。
- [使用条款](TERMS.md)：免费非商业；禁止批量/去水印/规避限制；用户责任与责任限制。
- [投诉与下架](TAKEDOWN.md)：权利人如何在 48 小时内要求移除功能。
- [第三方与模型许可](THIRD_PARTY_NOTICES.md)：依赖、FFmpeg、Whisper、SenseVoice 的许可与署名要求。

## 许可

项目代码 MIT；依赖和模型另有许可，见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
