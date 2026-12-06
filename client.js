// dsh-video-to-doc · 浏览器半边
// 左侧栏一个入口，主区域是「视频逐字稿提取」工作台：填链接 → 本机提取 → 逐字稿预览。
window.__ModuleLoader__.load({
  id: 'dsh-video-to-doc',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const PANEL = 'video-to-doc'
    const API = '/dsh-video-to-doc/api'

    const TEXT = {
      zh: {
        'app.title': '视频逐字稿提取',
        'app.subtitle': '抖音 · 小红书 · B站 · 今日头条 · 本地录屏 → 不烧Token提取逐字稿',
        'tab.run': '提取',
        'tab.recent': '最近成品',
        'tab.guide': '使用说明',
        'status.ready': '引擎就绪',
        'status.notReady': '需要准备',
        'status.checking': '检测中…',
        'status.refresh': '重新检测',
        'status.checks': '检查项',
        'setup.title': '首次准备',
        'setup.hint': '需要下载 Python 依赖和模型：Whisper 约 1.5GB（质量好），SenseVoice 约 230MB（速度快）。准备一次，后续直接提取。',
        'setup.model': '转写模型',
        'setup.whisper': 'Whisper（约 1.5GB，质量优先）',
        'setup.sensevoice': 'SenseVoice（约 230MB，速度快）',
        'setup.start': '准备引擎',
        'setup.starting': '正在准备…',
        'setup.running': '正在准备引擎',
        'setup.done': '引擎准备完成',
        'setup.failed': '准备失败',
        'setup.retry': '重新准备',
        'setup.doneButton': '准备完成',
        'setup.log': '准备日志',
        'setup.change': '准备 / 更换模型',
        'setup.close': '收起',
        'setup.needWindows': '首版只支持 Windows 10/11。',
        'check.python': 'Python 3.11+',
        'check.venv': '独立 Python 环境',
        'check.deps': 'Python 依赖',
        'check.whisper': 'Whisper 模型',
        'check.sensevoice': 'SenseVoice 模型',
        'check.douyinCookie': '抖音 cookie（可选）',
        'check.xhsCookie': '小红书 cookie（可选）',
        'run.source': '视频链接或本地文件路径',
        'run.sourcePlaceholder': '粘贴 B站 / 抖音 / 小红书 / 头条链接，或 C:\\...\\录屏.mp4',
        'run.unsupported': '公开版只支持 B站、抖音、小红书、今日头条和本地文件；其他链接请先下载为本地文件。',
        'run.cardTitle': '提取任务',
        'legal.title': '合法使用确认',
        'legal.body': '我只处理本人拥有、已获授权，或依法可以合理使用的内容；遵守平台用户协议和著作权规定；不批量搬运、不二次分发、不用于违法用途。',
        'legal.note': '这个确认只保存在本机浏览器存储里，不上传。',
        'legal.accept': '我已知悉并同意',
        'run.title': '标题（可选）',
        'run.titlePlaceholder': '比如：抖音-小石头实验室',
        'run.engine': '转写引擎',
        'run.engineAuto': '自动（推荐）',
        'run.engineWhisper': 'Whisper 高质量',
        'run.engineSense': 'SenseVoice 高速',
        'run.lang': '语言',
        'run.langAuto': '自动识别',
        'run.langZh': '中文',
        'run.langEn': '英文',
        'run.page': 'B站分P（第几讲）',
        'run.start': '开始提取',
        'run.starting': '正在启动…',
        'run.noToken': '全程本机运行，不经过大模型，不消耗 token。',
        'run.needSetup': '先完成一次「准备引擎」才能开始提取。',
        'run.advanced': '数据目录与高级设置',
        'run.dataDir': '数据目录',
        'run.dataDirHint': '模型、工作文件、成品和 cookie 都在这里；不随 npm 包发布。',
        'run.openData': '打开数据目录',
        'run.openCookies': '打开 cookies 目录',
        'run.platform.bilibili': 'B站',
        'run.platform.douyin': '抖音',
        'run.platform.xiaohongshu': '小红书',
        'run.platform.toutiao': '今日头条',
        'run.platform.youtube': 'YouTube',
        'run.platform.web': '网页链接',
        'run.platform.local': '本地文件',
        'run.needDouyin': '抖音需要 cookies/douyin.json（扩展导出一次即可）。',
        'run.needXhs': '小红书需要 cookies/xhs.txt（JSON 用 json2netscape.py 转换）。',
        'run.loginWarning': '抖音/小红书需要登录态，属于实验性功能；仅用于你有权访问的内容，平台可能限制或变更。',
        'job.running': '正在提取',
        'job.elapsed': '已用时 {t}',
        'job.cancel': '取消任务',
        'job.cancelling': '正在取消…',
        'job.stage.0': '取素材',
        'job.stage.1': '转音频',
        'job.stage.2': '语音转写',
        'job.stage.3': '生成文档',
        'job.log': '运行日志',
        'job.logEmpty': '等待脚本输出…',
        'result.done': '提取完成',
        'result.failed': '提取失败',
        'result.cancelled': '已取消',
        'result.sentences': '{n} 句',
        'result.unit.sentences': '句',
        'result.unit.duration': '时长',
        'result.unit.engine': '引擎',
        'result.duration': '时长 {t}',
        'result.engine': '引擎 {e}',
        'result.output': '成品文件',
        'result.preview': '逐字稿预览',
        'result.expand': '展开全文',
        'result.collapse': '收起',
        'result.copyText': '复制全文',
        'result.copyPrompt': '复制复核指令',
        'result.openReview': '在对话中复核',
        'result.copyHint': '复制后到对话输入框粘贴发送；或点「在对话中复核」直接带入新对话。',
        'result.openFolder': '打开输出文件夹',
        'result.again': '再转一条',
        'result.noSpeech': '没有识别到口播语音：这条视频可能只有音乐或环境声，也可能只是纯画面。',
        'result.noPreview': '文件已生成，但预览读取失败。',
        'recent.empty': '还没有成品。',
        'recent.emptyHint': '在「提取」页跑完第一条，这里就会出现。',
        'recent.count': '共 {n} 份',
        'recent.noSpeech': '无口播',
        'recent.open': '查看',
        'recent.back': '返回列表',
        'recent.size': '{s}',
        'guide.intro': '把视频里的口播原样转成逐字稿：不做摘要、不改写，机器只负责断句和标点。',
        'guide.step1': '首次使用：在「提取」页顶部点「准备引擎」，选 Whisper 或 SenseVoice，等依赖和模型下载完成。',
        'guide.step2': '把视频链接或整段分享文案粘到输入框（会自动取出链接和标题）；本地录屏填完整路径。',
        'guide.step3': '标题不用填，系统会自动生成并显示在成品顶部；B站分多讲时填第几讲。点「开始提取」，依次跑：取素材 → 转音频 → 语音转写 → 生成文档。',
        'guide.step4': '完成后预览；需要校对时点「在对话中复核」，会把复核指令填进新对话草稿，检查后再发送。',
        'guide.platformTitle': '平台支持',
        'guide.platform.bilibili': 'B站',
        'guide.platform.xhs': '小红书',
        'guide.platform.douyin': '抖音',
        'guide.platform.toutiao': '今日头条',
        'guide.platform.local': '本地录屏',
        'guide.platform.video号': '微信视频号',
        'guide.status.yes': '直贴链接',
        'guide.status.cookie': '需 cookie',
        'guide.status.browser': '需 cookie + Edge',
        'guide.status.local': '直接选文件',
        'guide.status.no': '只能录屏',
        'guide.cookieTitle': '抖音 / 小红书 cookie（一次性）',
        'guide.cookie1': 'Edge 安装 J2TEAM Cookies 扩展。',
        'guide.cookie2': '打开视频页 → 点扩展 → 密码留空 → Export，得到 JSON。',
        'guide.cookie3': '抖音存为 cookies/douyin.json；小红书先转格式：python engine\\json2netscape.py xhs.json xhs.txt，也可以直接导出 Netscape 格式。',
        'guide.cookie4': 'cookie 一般能用几周，失效后重新导出。',
        'guide.rulesTitle': '整句规则',
        'guide.rule1': '一个时间戳 = 一个能独立读懂的完整句子。',
        'guide.rule2': '句末只用 。！？，不以逗号、顿号、分号或连词收尾。',
        'guide.rule3': '跨行断开的词会接回来，不出现半句话。',
        'guide.rule4': '逐字稿保留口语和重复，只断句加标点。',
        'guide.safetyTitle': '安全边界',
        'guide.safety1': '只执行固定脚本，参数走 argv，不经过 shell。',
        'guide.safety2': '接口只允许当前 DSH 页面同源调用。',
        'guide.safety3': '读写限制在数据目录的 output/ 和 work/ 内，音频不出本机。',
        'guide.safety4': '不装服务、不开机自启、不改注册表和 PATH。',
        'guide.dataTitle': '数据目录',
        'guide.data1': '模型、中间文件、成品和 cookie 都在 ~/.dsh-video-to-doc；不随 npm 包发布，也不会上传。',
        'guide.privacyTitle': '隐私',
        'guide.privacy1': '音频和转写只在本机；下载视频时访问对应平台，下载模型时访问 Hugging Face 镜像；插件不收集遥测。',
        'guide.failTitle': '失败时怎么看',
        'guide.fail1': '日志里的「✗ 失败于：xxx」说明卡在哪个阶段；「建议」一行给出下一步；完整日志在数据目录的 logs/。',
        'guide.tokenTitle': '关于 token',
        'guide.token1': '下载、转码、ASR、Markdown 全部在本机完成，不调用模型，提取本身 0 token。',
        'guide.token2': '只有你把「复核指令」发给 Agent 时，才会产生少量 token。',
        'notice.copied': '已复制到剪贴板',
        'notice.copiedShort': '已复制',
        'notice.copyFailed': '复制失败，请手动选中',
        'notice.copyFailedShort': '复制失败',
        'notice.reviewOpened': '已在新对话里填好复核指令，检查后发送即可。',
        'notice.reviewCopied': '已复制复核指令，到对话输入框粘贴发送即可。',
        'notice.statusFailed': '环境检测失败',
        'notice.rechecked': '已重新检测',
        'notice.runFailed': '启动失败',
        'notice.fileFailed': '读取文件失败',
        'notice.folderOpened': '已打开输出文件夹',
        'notice.folderFailed': '打开文件夹失败',
        'notice.cancelled': '任务已取消',
        'notice.workspaceSaved': '工作区已更新',
      },
      en: {
        'app.title': 'Video transcript extraction',
        'app.subtitle': 'Douyin · Rednote · Bilibili · Toutiao · local recordings → extract transcripts without burning tokens',
        'tab.run': 'Extract',
        'tab.recent': 'Recent',
        'tab.guide': 'Guide',
        'status.ready': 'Engine ready',
        'status.notReady': 'Setup needed',
        'status.checking': 'Checking…',
        'status.refresh': 'Re-check',
        'status.checks': 'Checks',
        'setup.title': 'First-time setup',
        'setup.hint': 'Download the Python dependencies and one ASR model: Whisper (about 1.5GB, best quality) or SenseVoice (about 230MB, faster). One-time setup.',
        'setup.model': 'ASR model',
        'setup.whisper': 'Whisper (about 1.5GB, quality first)',
        'setup.sensevoice': 'SenseVoice (about 230MB, faster)',
        'setup.start': 'Prepare engine',
        'setup.starting': 'Preparing…',
        'setup.running': 'Preparing engine',
        'setup.done': 'Engine ready',
        'setup.failed': 'Setup failed',
        'setup.retry': 'Prepare again',
        'setup.doneButton': 'Ready',
        'setup.log': 'Setup log',
        'setup.change': 'Prepare / switch model',
        'setup.close': 'Collapse',
        'setup.needWindows': 'The first release supports Windows 10/11 only.',
        'check.python': 'Python 3.11+',
        'check.venv': 'Private Python environment',
        'check.deps': 'Python dependencies',
        'check.whisper': 'Whisper model',
        'check.sensevoice': 'SenseVoice model',
        'check.douyinCookie': 'Douyin cookie (optional)',
        'check.xhsCookie': 'Rednote cookie (optional)',
        'run.source': 'Video link or local file',
        'run.sourcePlaceholder': 'Paste a Bilibili / Douyin / Rednote / Toutiao link, or C:\\...\\recording.mp4',
        'run.unsupported': 'The public version supports Bilibili, Douyin, Rednote, Toutiao and local files only. Download other links locally first.',
        'run.cardTitle': 'Extraction',
        'legal.title': 'Lawful use',
        'legal.body': 'I will process only content I own, have permission to use, or may lawfully use; I will comply with platform terms and copyright law; I will not bulk-copy, redistribute, or use it for unlawful purposes.',
        'legal.note': 'This acknowledgement is stored only in this browser on this machine; it is never uploaded.',
        'legal.accept': 'I understand and agree',
        'run.title': 'Title (optional)',
        'run.titlePlaceholder': 'e.g. Douyin - Little Stone Lab',
        'run.engine': 'Engine',
        'run.engineAuto': 'Auto (recommended)',
        'run.engineWhisper': 'Whisper (quality)',
        'run.engineSense': 'SenseVoice (speed)',
        'run.lang': 'Language',
        'run.langAuto': 'Auto detect',
        'run.langZh': 'Chinese',
        'run.langEn': 'English',
        'run.page': 'Bilibili part',
        'run.start': 'Start extraction',
        'run.starting': 'Starting…',
        'run.noToken': 'Runs entirely on this machine. No model call, no tokens.',
        'run.needSetup': 'Run “Prepare engine” once before extracting.',
        'run.advanced': 'Data directory and advanced',
        'run.dataDir': 'Data directory',
        'run.dataDirHint': 'Models, work files, transcripts and cookies live here; they are not part of the npm package.',
        'run.openData': 'Open data directory',
        'run.openCookies': 'Open cookies directory',
        'run.platform.bilibili': 'Bilibili',
        'run.platform.douyin': 'Douyin',
        'run.platform.xiaohongshu': 'Rednote',
        'run.platform.toutiao': 'Toutiao',
        'run.platform.youtube': 'YouTube',
        'run.platform.web': 'Web link',
        'run.platform.local': 'Local file',
        'run.needDouyin': 'Douyin needs cookies/douyin.json (export once with the extension).',
        'run.needXhs': 'Rednote needs cookies/xhs.txt (convert the JSON with json2netscape.py).',
        'run.loginWarning': 'Douyin and Rednote need a signed-in session; this is experimental. Use it only for content you may access; the platform may change or restrict it.',
        'job.running': 'Extracting',
        'job.elapsed': '{t} elapsed',
        'job.cancel': 'Cancel',
        'job.cancelling': 'Cancelling…',
        'job.stage.0': 'Fetch media',
        'job.stage.1': 'Convert audio',
        'job.stage.2': 'Transcribe',
        'job.stage.3': 'Write Markdown',
        'job.log': 'Log',
        'job.logEmpty': 'Waiting for output…',
        'result.done': 'Done',
        'result.failed': 'Failed',
        'result.cancelled': 'Cancelled',
        'result.unit.sentences': 'sentences',
        'result.unit.duration': 'duration',
        'result.unit.engine': 'engine',
        'result.sentences': '{n} sentences',
        'result.duration': 'Duration {t}',
        'result.engine': 'Engine {e}',
        'result.output': 'Output file',
        'result.preview': 'Transcript preview',
        'result.expand': 'Show all',
        'result.collapse': 'Collapse',
        'result.copyText': 'Copy text',
        'result.copyPrompt': 'Copy review prompt',
        'result.openReview': 'Review in chat',
        'result.copyHint': 'Paste the copied text into a chat input; or click “Review in chat” to open a draft with the prompt filled in.',
        'result.openFolder': 'Open output folder',
        'result.again': 'Extract another',
        'result.noSpeech': 'No spoken words were detected. This video may contain only music, ambience, or visuals.',
        'result.noPreview': 'The file exists, but preview could not be read.',
        'recent.empty': 'No transcripts yet.',
        'recent.emptyHint': 'Run the first extraction and it will show up here.',
        'recent.count': '{n} files',
        'recent.noSpeech': 'No speech',
        'recent.open': 'Open',
        'recent.back': 'Back to list',
        'recent.size': '{s}',
        'guide.intro': 'Turn spoken content into a verbatim transcript. No summary, no rewrite; the machine only adds punctuation and sentence breaks.',
        'guide.step1': 'First run: click “Prepare engine” at the top of the Extract tab and wait for the dependencies and one model to download.',
        'guide.step2': 'Paste a video link or the whole share text (the link and title are extracted automatically). For local recordings, enter the full path.',
        'guide.step3': 'No title field: the title is generated automatically and shown at the top of the result. Set the part number for multi-part Bilibili links. Click Start and watch: fetch → convert → transcribe → write Markdown.',
        'guide.step4': 'Preview the transcript. For a review, click “Review in chat” to open a new draft with the prompt filled in, then send it when ready.',
        'guide.platformTitle': 'Platforms',
        'guide.platform.bilibili': 'Bilibili',
        'guide.platform.xhs': 'Rednote',
        'guide.platform.douyin': 'Douyin',
        'guide.platform.toutiao': 'Toutiao',
        'guide.platform.local': 'Local recording',
        'guide.platform.video号': 'WeChat Channels',
        'guide.status.yes': 'Direct link',
        'guide.status.cookie': 'Cookie required',
        'guide.status.browser': 'Cookie + Edge',
        'guide.status.local': 'Pick a file',
        'guide.status.no': 'Record only',
        'guide.cookieTitle': 'Douyin / Rednote cookie (one time)',
        'guide.cookie1': 'Install the J2TEAM Cookies extension in Edge.',
        'guide.cookie2': 'Open the video page, click the extension, leave the password empty, Export JSON.',
        'guide.cookie3': 'Save Douyin as cookies/douyin.json; convert Rednote first: python engine\\json2netscape.py xhs.json xhs.txt (or export Netscape format directly).',
        'guide.cookie4': 'Cookies usually last a few weeks; export again when they expire.',
        'guide.rulesTitle': 'Sentence rules',
        'guide.rule1': 'One timestamp = one complete, independently readable sentence.',
        'guide.rule2': 'A sentence ends with 。！？, never a comma, semicolon or conjunction.',
        'guide.rule3': 'Words split across lines are rejoined; no half sentences.',
        'guide.rule4': 'Verbatim: keep spoken repeats and fillers; only add punctuation.',
        'guide.safetyTitle': 'Safety',
        'guide.safety1': 'Only fixed scripts run; arguments are passed via argv, never a shell.',
        'guide.safety2': 'The API accepts only same-origin calls from this DSH page.',
        'guide.safety3': 'Reads and writes stay inside the data directory output/ and work/; audio never leaves the machine.',
        'guide.safety4': 'No service, no autostart, no registry or PATH changes.',
        'guide.dataTitle': 'Data directory',
        'guide.data1': 'Models, work files, transcripts and cookies live in ~/.dsh-video-to-doc; they are not part of the npm package and are never uploaded.',
        'guide.privacyTitle': 'Privacy',
        'guide.privacy1': 'Audio and transcripts stay local; downloading a video contacts that platform, downloading a model contacts the Hugging Face endpoint; the plugin collects no telemetry.',
        'guide.failTitle': 'When it fails',
        'guide.fail1': '“✗ Failed at: xxx” names the stage; the hint line suggests the next step; full logs are in the data directory logs/.',
        'guide.tokenTitle': 'Tokens',
        'guide.token1': 'Download, ffmpeg, ASR and Markdown all run locally. Extraction itself costs 0 tokens.',
        'guide.token2': 'Tokens are spent only if you send the review prompt to the agent.',
        'notice.copied': 'Copied',
        'notice.copiedShort': 'Copied',
        'notice.copyFailed': 'Copy failed, select manually',
        'notice.copyFailedShort': 'Copy failed',
        'notice.reviewOpened': 'The review prompt is in a new chat draft. Send it when ready.',
        'notice.reviewCopied': 'Review prompt copied. Paste it into a chat input.',
        'notice.statusFailed': 'Environment check failed',
        'notice.rechecked': 'Re-checked',
        'notice.runFailed': 'Could not start',
        'notice.fileFailed': 'Could not read file',
        'notice.folderOpened': 'Output folder opened',
        'notice.folderFailed': 'Could not open folder',
        'notice.cancelled': 'Task cancelled',
        'notice.workspaceSaved': 'Workspace updated',
      },
    }

    const PLATFORM_LABEL = {
      bilibili: 'B站',
      douyin: '抖音',
      xiaohongshu: '小红书',
      toutiao: '头条',
      youtube: 'YouTube',
      web: '网页',
      local: '本地文件',
    }

    const PLATFORM_PREFIX = {
      bilibili: 'B站',
      douyin: '抖音',
      xiaohongshu: '小红书',
      toutiao: '头条',
      youtube: 'YouTube',
      web: '网页',
      local: '',
    }

    /** 成品标题统一带平台前缀，例如「B站-被窝里玩手机教程」；本地文件用「本地-」。 */
    function withPlatformPrefix(title, platform, lang) {
      const text = String(title || '').trim()
      if (!text) return ''
      const prefix = platform === 'local'
        ? (lang === 'en' ? 'Local' : '本地')
        : (PLATFORM_PREFIX[platform] || '')
      if (!prefix || text.startsWith(`${prefix}-`)) return text
      return `${prefix}-${text}`
    }

    function detectPlatform(source) {
      const text = extractUrl(source) || String(source || '').trim()
      if (!/^https?:\/\//i.test(text)) return 'local'
      let host = ''
      try {
        host = new URL(text).hostname.toLowerCase()
      } catch {
        return 'web'
      }
      const on = (domain) => host === domain || host.endsWith(`.${domain}`)
      if (on('bilibili.com') || on('b23.tv')) return 'bilibili'
      if (on('douyin.com') || on('v.douyin.com')) return 'douyin'
      if (on('xiaohongshu.com') || on('xhslink.com')) return 'xiaohongshu'
      if (on('toutiao.com') || on('ixigua.com')) return 'toutiao'
      if (on('youtube.com') || host === 'youtu.be') return 'youtube'
      return 'web'
    }

    /** 分享文案常常是「标题 + 表情 + 链接」，取出其中第一条 http(s) 链接。 */
    function extractUrl(text) {
      const match = /(https?:\/\/[^\s"'<>]+)/i.exec(String(text || ''))
      if (!match) return ''
      return match[1].replace(/[)\]】》，。！？、；;'"”’]+$/, '')
    }

    /** 从分享文案里取出标题：去掉链接、分享话术、作者信息、话题和表情；取不到留空。 */
    function shareTitle(text) {
      const raw = String(text || '').trim()
      if (!raw) return ''
      const url = extractUrl(raw)
      const before = (url ? raw.slice(0, raw.indexOf(url)) : raw).trim()
      const bracket = /[【《]([^】》]{2,120})[】》]/.exec(before)
      let candidate = ''
      if (bracket) {
        const inside = bracket[1].trim()
        if (/的(作品|图文|直播|日常|视频|主页)$/.test(inside)) {
          candidate = before.slice(bracket.index + bracket[0].length)
          if (!candidate.trim()) candidate = before.slice(0, bracket.index)
        } else {
          candidate = inside
        }
      } else {
        candidate = before
      }
      candidate = candidate
        .split(/\s+[-|｜]\s+/)[0]
        .replace(/^\s*\d+(?:\.\d+)?\s*/, '')
        .replace(/复制打开抖音[，,]\s*看看/g, '')
        .replace(/复制此链接[，,]\s*打开(?:Dou音|抖音)搜索[，,]?\s*/gi, '')
        .replace(/长按复制此条消息[，,]?\s*/g, '')
        .replace(/打开(?:Dou音|抖音)搜索[，,]?\s*/gi, '')
        .replace(/^看看\s*/, '')
        .replace(/[【】《》]/g, '')
        .replace(/["“”‘’]/g, '')
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
        .replace(/(^|\s)#[^\s#]+/g, ' ')
        .replace(/\s*[-_|]\s*(小红书|抖音|今日头条|哔哩哔哩|bilibili|B站)\s*$/i, '')
        .replace(/^[\s\-—|｜:：,，。.!！?？]+|[\s\-—|｜:：,，。.!！?？]+$/g, '')
        .replace(/\s+/g, ' ')
        .trim()
      if (!candidate || /^(抖音|小红书|今日头条|哔哩哔哩|bilibili|B站)$/i.test(candidate)) return ''
      return candidate.slice(0, 80)
    }

    function formatSize(bytes) {
      if (!bytes) return '0 B'
      if (bytes < 1024) return `${bytes} B`
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
      return `${(bytes / 1024 / 1024).toFixed(1)} MB`
    }

    function formatElapsed(ms) {
      const total = Math.max(0, Math.floor(ms / 1000))
      const minutes = Math.floor(total / 60)
      const seconds = total % 60
      if (minutes >= 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
      return `${minutes}:${String(seconds).padStart(2, '0')}`
    }

    function formatDate(ms) {
      try {
        return new Date(ms).toLocaleString(undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      } catch {
        return ''
      }
    }

    /** 预览只显示正文：去掉 YAML 头、H1、引用行和分隔线，再去掉加粗标记。复制仍用完整文件。 */
    function cleanTranscript(text) {
      const body = String(text || '').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
      const kept = []
      for (const line of body.split(/\r?\n/)) {
        if (/^#\s/.test(line)) continue
        if (/^>\s/.test(line)) continue
        if (/^---+\s*$/.test(line)) continue
        kept.push(line.replace(/\*\*/g, ''))
      }
      return kept.join('\n').replace(/\n{3,}/g, '\n\n').trim()
    }

    function stageIndex(job) {
      if (!job) return 0
      if (job.state === 'done') return 4
      const stage = job.stage || ''
      if (stage === '转换音频') return 1
      if (stage === '语音转写') return 2
      if (stage === '生成文档') return 3
      return 0
    }

    const CSS = `
.vtd-root { height: 100%; overflow: auto; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); }
.vtd-wrap { max-width: 1080px; margin: 0 auto; padding: 28px 32px 72px; box-sizing: border-box; }
.vtd-head { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 20px; }
.vtd-logo { width: 40px; height: 40px; border-radius: 12px; background: var(--dsw-alias-bg-layer-2); border: 1px solid var(--dsw-alias-border-l1); display: flex; align-items: center; justify-content: center; flex: none; color: var(--dsw-alias-brand-primary); }
.vtd-title { margin: 0; font-size: 22px; line-height: 1.3; font-weight: 650; letter-spacing: -0.01em; }
.vtd-sub { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.5; }
.vtd-head-right { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.vtd-pill { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; padding: 5px 10px; font-size: 12px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); cursor: pointer; }
.vtd-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); flex: none; }
.vtd-dot.ok { background: var(--dsw-alias-state-success-primary); }
.vtd-dot.warn { background: var(--dsw-alias-state-warn-primary); }
.vtd-dot.err { background: var(--dsw-alias-state-error-primary); }
.vtd-ghost { border: 1px solid var(--dsw-alias-border-l1); background: transparent; color: var(--dsw-alias-label-secondary); border-radius: 8px; padding: 6px 10px; font-size: 12px; cursor: pointer; font-family: inherit; }
.vtd-ghost:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.vtd-tabs { display: flex; gap: 2px; border-bottom: 1px solid var(--dsw-alias-border-l1); margin-bottom: 18px; }
.vtd-tab { border: 0; background: transparent; color: var(--dsw-alias-label-secondary); padding: 9px 14px; font-size: 13px; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; font-family: inherit; }
.vtd-tab:hover { color: var(--dsw-alias-label-primary); }
.vtd-tab.on { color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-brand-primary); font-weight: 600; }
.vtd-card { background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; padding: 18px 20px; margin-bottom: 16px; }
.vtd-card-head { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.vtd-card-title { font-size: 14px; font-weight: 600; }
.vtd-field { display: block; margin-bottom: 14px; }
.vtd-label { display: block; font-size: 12px; color: var(--dsw-alias-label-secondary); margin-bottom: 6px; }
.vtd-input, .vtd-area, .vtd-select { width: 100%; box-sizing: border-box; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); border-radius: 9px; padding: 9px 11px; font-size: 13px; font-family: inherit; outline: none; }
.vtd-area { resize: vertical; min-height: 62px; line-height: 1.6; }
.vtd-input:focus, .vtd-area:focus, .vtd-select:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); }
.vtd-row { display: grid; grid-template-columns: 1.2fr .9fr .7fr; gap: 12px; }
.vtd-hint { font-size: 12px; color: var(--dsw-alias-label-secondary); line-height: 1.5; }
.vtd-chip { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; padding: 2px 8px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); }
.vtd-note { display: flex; gap: 8px; align-items: flex-start; font-size: 12px; color: var(--dsw-alias-label-secondary); line-height: 1.6; margin-top: 10px; }
.vtd-actions { display: flex; align-items: center; gap: 10px; margin-top: 4px; flex-wrap: wrap; }
.vtd-btn { border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); border-radius: 9px; padding: 9px 14px; font-size: 13px; cursor: pointer; font-family: inherit; }
.vtd-btn:hover { background: var(--dsw-alias-bg-layer-2); }
.vtd-btn:disabled { opacity: .55; cursor: default; }
.vtd-btn.primary { background: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); color: #fff; font-weight: 600; }
.vtd-btn.primary:hover { filter: brightness(1.06); }
.vtd-btn.danger { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, transparent); }
.vtd-spacer { flex: 1; }
.vtd-steps { display: flex; gap: 6px; margin: 6px 0 14px; flex-wrap: wrap; }
.vtd-step { display: flex; align-items: center; gap: 7px; font-size: 12px; color: var(--dsw-alias-label-secondary); padding: 5px 10px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); }
.vtd-step.done { color: var(--dsw-alias-state-success-primary); }
.vtd-step.active { color: var(--dsw-alias-label-primary); box-shadow: inset 0 0 0 1px var(--dsw-alias-brand-primary); }
.vtd-step i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; display: block; }
.vtd-log { margin: 0; max-height: 240px; overflow: auto; background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; padding: 10px 12px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; line-height: 1.65; white-space: pre-wrap; word-break: break-all; color: var(--dsw-alias-label-secondary); }
.vtd-meter { height: 4px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); overflow: hidden; margin: 10px 0 14px; }
.vtd-meter i { display: block; height: 100%; background: var(--dsw-alias-brand-primary); transition: width .4s ease; }
.vtd-meter.running i { width: 35%; animation: vtd-slide 1.4s ease-in-out infinite; }
@keyframes vtd-slide { 0% { transform: translateX(-100%); } 100% { transform: translateX(320%); } }
.vtd-stats { display: flex; gap: 18px; flex-wrap: wrap; margin: 2px 0 12px; }
.vtd-result-title { font-size: 15px; font-weight: 600; margin: 0 0 8px; word-break: break-word; }
.vtd-stat b { display: block; font-size: 16px; font-weight: 650; }
.vtd-stat span { font-size: 11px; color: var(--dsw-alias-label-secondary); }
.vtd-path { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; color: var(--dsw-alias-label-secondary); word-break: break-all; }
.vtd-pre { margin: 0; max-height: 420px; overflow: auto; background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; padding: 14px 16px; font-size: 13px; line-height: 1.8; white-space: pre-wrap; word-break: break-word; }
.vtd-pre.short { max-height: 260px; }
.vtd-list { display: flex; flex-direction: column; gap: 2px; }
.vtd-item { display: flex; align-items: center; gap: 12px; padding: 10px 8px; border-radius: 9px; cursor: pointer; border: 0; background: transparent; text-align: left; color: inherit; font-family: inherit; }
.vtd-item:hover { background: var(--dsw-alias-bg-layer-2); }
.vtd-item-name { font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vtd-item-meta { margin-left: auto; display: flex; gap: 10px; font-size: 11px; color: var(--dsw-alias-label-secondary); flex: none; }
.vtd-empty { text-align: center; padding: 34px 10px; color: var(--dsw-alias-label-secondary); }
.vtd-empty b { display: block; color: var(--dsw-alias-label-primary); font-size: 14px; margin-bottom: 6px; }
.vtd-notice { border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); border-radius: 9px; padding: 9px 12px; font-size: 12px; margin-bottom: 14px; }
.vtd-notice.err { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent); }
.vtd-toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); z-index: 1000; max-width: min(680px, 86vw); border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); border-radius: 10px; padding: 10px 14px; font-size: 13px; box-shadow: 0 8px 30px rgba(0, 0, 0, .18); }
.vtd-toast.err { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent); }
.vtd-checks { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 6px 16px; margin-top: 10px; }
.vtd-setup-models { display: flex; flex-direction: column; gap: 8px; margin-top: 6px; }
.vtd-setup-models .vtd-check input { accent-color: var(--dsw-alias-brand-primary); }
.vtd-check { display: flex; gap: 8px; align-items: center; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.vtd-check .vtd-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vtd-guide h3 { font-size: 13px; margin: 0 0 8px; }
.vtd-token { border-left: 3px solid var(--dsw-alias-brand-primary); padding-left: 17px; }
.vtd-token h3, .vtd-token p { font-weight: 650; color: var(--dsw-alias-label-primary); }
.vtd-token p { margin: 4px 0 0; }
.vtd-guide p { font-size: 13px; line-height: 1.75; color: var(--dsw-alias-label-secondary); margin: 0 0 10px; }
.vtd-guide p:last-child { margin-bottom: 0; }
.vtd-guide li { font-size: 13px; line-height: 1.75; color: var(--dsw-alias-label-secondary); margin: 3px 0; }
.vtd-guide ol, .vtd-guide ul { margin: 0 0 10px; padding-left: 20px; }
.vtd-guide .vtd-card > :last-child { margin-bottom: 0; }
.vtd-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.vtd-table th, .vtd-table td { text-align: left; padding: 7px 8px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.vtd-table th { font-size: 11px; color: var(--dsw-alias-label-secondary); font-weight: 500; }
.vtd-ok { color: var(--dsw-alias-state-success-primary); }
.vtd-warn { color: var(--dsw-alias-state-warn-primary); }
.vtd-err { color: var(--dsw-alias-state-error-primary); }
.vtd-details { border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; padding: 0 12px; margin-top: 12px; }
.vtd-details summary { cursor: pointer; font-size: 12px; color: var(--dsw-alias-label-primary); font-weight: 600; padding: 10px 0; list-style: none; }
.vtd-details summary::-webkit-details-marker { display: none; }
.vtd-details[open] { padding-bottom: 12px; }
@media (max-width: 860px) { .vtd-wrap { padding: 20px 18px 60px; } .vtd-row { grid-template-columns: 1fr; } }
`

    function Icon(props) {
      const size = (props && props.size) || 18
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('rect', { x: 2.5, y: 4.5, width: 19, height: 15, rx: 2.5 }),
        h('path', { d: 'M6.5 4.5v15M17.5 4.5v15' }),
        h('path', { d: 'M9.6 9.9h4.8M9.6 14.1h4.8' }))
    }

    function BigIcon() {
      return h('svg', {
        width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('rect', { x: 2.5, y: 4.5, width: 19, height: 15, rx: 2.5 }),
        h('path', { d: 'M6.5 4.5v15M17.5 4.5v15' }),
        h('path', { d: 'M9.6 9.9h4.8M9.6 14.1h4.8' }))
    }

    function apply(ctx) {
      const locale = ctx.get('locale')
      let uiWorkspace = null
      try {
        ctx.inject(['uiWorkspace'], (c) => { uiWorkspace = c.uiWorkspace })
      } catch (error) {
        console.warn('[video-to-doc] uiWorkspace unavailable', error)
      }
      const dictsDispose = []
      if (locale && typeof locale.register === 'function') {
        try {
          dictsDispose.push(locale.register('video-to-doc', 'zh', TEXT.zh))
          dictsDispose.push(locale.register('video-to-doc', 'en', TEXT.en))
        } catch (error) {
          console.warn('[video-to-doc] locale register failed', error)
        }
      }
      ctx.effect(() => () => {
        for (const dispose of dictsDispose) {
          try { dispose() } catch { /* ignore */ }
        }
      })

      function getLang() {
        if (locale && typeof locale.getSnapshot === 'function') {
          const active = String(locale.getSnapshot().active || '')
          return /^en/i.test(active) ? 'en' : 'zh'
        }
        return /^en/i.test(navigator.language || '') ? 'en' : 'zh'
      }

      function useLang() {
        return React.useSyncExternalStore(
          (callback) => (locale && typeof locale.subscribe === 'function' ? locale.subscribe(callback) : () => {}),
          getLang,
          getLang,
        )
      }

      function useT() {
        const lang = useLang()
        return React.useCallback((key, vars) => {
          let text = (TEXT[lang] && TEXT[lang][key]) || TEXT.zh[key] || key
          if (vars) {
            text = text.replace(/\{(\w+)\}/g, (whole, name) => (vars[name] === undefined ? whole : String(vars[name])))
          }
          return text
        }, [lang])
      }

      async function api(path, options) {
        const init = { ...options }
        if (init.body && typeof init.body !== 'string') {
          init.headers = { 'content-type': 'application/json', ...(init.headers || {}) }
          init.body = JSON.stringify(init.body)
        }
        const response = await fetch(`${API}${path}`, init)
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`)
        return data
      }

      function Panel() {
        const t = useT()
        const [status, setStatus] = React.useState(null)
        const [statusError, setStatusError] = React.useState('')
        const [checking, setChecking] = React.useState(false)
        const [showChecks, setShowChecks] = React.useState(false)
        const [tab, setTab] = React.useState('run')
        const [source, setSource] = React.useState('')
        const [legalAccepted, setLegalAccepted] = React.useState(() => {
          try { return localStorage.getItem('vtd-legal-accepted') === '1' } catch { return false }
        })
        const [engine, setEngine] = React.useState('auto')
        const [lang, setLang] = React.useState('')
        const [page, setPage] = React.useState(1)
        const [job, setJob] = React.useState(null)
        const [busy, setBusy] = React.useState(false)
        const [setupModel, setSetupModel] = React.useState('whisper')
        const [setupBusy, setSetupBusy] = React.useState(false)
        const [forceSetup, setForceSetup] = React.useState(false)
        const [notice, setNotice] = React.useState('')
        const [noticeErr, setNoticeErr] = React.useState(false)
        const [copiedKey, setCopiedKey] = React.useState('')
        const [copyErrorKey, setCopyErrorKey] = React.useState('')
        const [preview, setPreview] = React.useState(null)
        const [expanded, setExpanded] = React.useState(false)
        const [showAll, setShowAll] = React.useState(false)
        const [tick, setTick] = React.useState(Date.now())
        const [recentPick, setRecentPick] = React.useState(null)
        const logRef = React.useRef(null)
        const noticeTimer = React.useRef(0)
        const copyTimer = React.useRef(0)

        const flash = (message, isError) => {
          setNotice(message)
          setNoticeErr(Boolean(isError))
          window.clearTimeout(noticeTimer.current)
          noticeTimer.current = window.setTimeout(() => setNotice(''), 4200)
        }

        const loadStatus = React.useCallback(async (message) => {
          setChecking(true)
          setStatusError('')
          try {
            const data = await api('/status')
            setStatus(data)
            if (message) flash(message)
            return data
          } catch (error) {
            setStatusError(error.message)
            return null
          } finally {
            setChecking(false)
          }
        }, [])

        React.useEffect(() => {
          loadStatus()
          api('/job').then((data) => { if (data.job) setJob(data.job) }).catch(() => {})
          // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [])

        React.useEffect(() => {
          if (!job || job.state !== 'running') return undefined
          let stopped = false
          const timer = window.setInterval(async () => {
            try {
              const data = await api('/job')
              if (stopped) return
              if (data.job) setJob(data.job)
              if (!data.job || data.job.state !== 'running') {
                window.clearInterval(timer)
                loadStatus()
              }
            } catch { /* keep polling */ }
          }, 1200)
          return () => { stopped = true; window.clearInterval(timer) }
        }, [job && job.state, loadStatus])

        React.useEffect(() => {
          if (!job || job.state !== 'running') return undefined
          const timer = window.setInterval(() => setTick(Date.now()), 1000)
          return () => window.clearInterval(timer)
        }, [job && job.state])

        React.useEffect(() => {
          const node = logRef.current
          if (node) node.scrollTop = node.scrollHeight
        }, [job && job.lines ? job.lines.length : 0])

        React.useEffect(() => {
          if (job && job.state === 'done' && job.kind === 'run' && job.outputName) {
            api(`/file?name=${encodeURIComponent(job.outputName)}`)
              .then((data) => setPreview(data))
              .catch(() => setPreview(null))
          }
        }, [job && job.state, job && job.kind, job && job.outputName])

        const platform = detectPlatform(source)
        const running = Boolean(job && job.state === 'running')
        const currentStage = stageIndex(job)

        const copyText = async (text, key) => {
          let ok = false
          try {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
              await navigator.clipboard.writeText(text)
              ok = true
            }
          } catch {
            ok = false
          }
          if (!ok) {
            try {
              const area = document.createElement('textarea')
              area.value = text
              area.setAttribute('readonly', '')
              area.style.position = 'fixed'
              area.style.top = '-1000px'
              document.body.appendChild(area)
              area.select()
              ok = document.execCommand('copy')
              document.body.removeChild(area)
            } catch {
              ok = false
            }
          }
          if (ok) {
            setCopiedKey(key || '')
            setCopyErrorKey('')
            window.clearTimeout(copyTimer.current)
            copyTimer.current = window.setTimeout(() => setCopiedKey(''), 1800)
            flash(t('notice.copied'))
          } else {
            setCopyErrorKey(key || '')
            setCopiedKey('')
            window.clearTimeout(copyTimer.current)
            copyTimer.current = window.setTimeout(() => setCopyErrorKey(''), 1800)
            flash(t('notice.copyFailed'), true)
          }
        }

        const openReview = () => {
          const prompt = reviewPrompt()
          if (uiWorkspace && typeof uiWorkspace.startSession === 'function') {
            try {
              uiWorkspace.startSession(undefined, { prompt, whenDraftExists: 'replace' })
              flash(t('notice.reviewOpened'))
              return
            } catch (error) {
              console.warn('[video-to-doc] startSession failed', error)
            }
          }
          copyText(prompt, 'prompt')
          flash(t('notice.reviewCopied'))
        }

        const reviewPrompt = () => {
          const output = (job && job.output) || (preview && preview.name) || ''
          return `请复核这份逐字稿，按 AGENTS.md 的质量清单检查：首尾各 3 句、随机抽 5 句、机械错误（逗号/连词结尾、跨行断词、重复段落、时间戳跳号）、专名与数字。只列出需要修改的地方，不要重写全文。\n\n文件：${output}`
        }

        const start = async () => {
          const raw = source.trim()
          if (!raw) return flash(t('run.sourcePlaceholder'), true)
          const normalized = extractUrl(raw) || raw
          if (normalized !== raw) setSource(normalized)
          const p = detectPlatform(normalized)
          if (!['bilibili', 'douyin', 'xiaohongshu', 'toutiao', 'local'].includes(p)) {
            return flash(t('run.unsupported'), true)
          }
          setBusy(true)
          setNotice('')
          setPreview(null)
          setExpanded(false)
          let derivedTitle = ''
          if (p === 'local') {
            const base = normalized.split(/[\\/]/).pop().replace(/\.[^.]+$/, '')
            derivedTitle = withPlatformPrefix(base, 'local', getLang())
          } else {
            const shared = shareTitle(raw)
            if (shared) {
              derivedTitle = withPlatformPrefix(shared, p, getLang())
            } else if (/^https?:\/\//i.test(normalized)) {
              try {
                const data = await api(`/title?source=${encodeURIComponent(normalized)}`)
                if (data.title) derivedTitle = withPlatformPrefix(data.title, p, getLang())
              } catch { /* 标题读取失败不阻塞提取 */ }
            }
          }
          if (p === 'bilibili' && Number(page) > 1 && derivedTitle) {
            const suffix = `-p${String(Number(page)).padStart(2, '0')}`
            if (!derivedTitle.endsWith(suffix)) derivedTitle += suffix
          }
          try {
            const data = await api('/run', {
              method: 'POST',
              body: { source: normalized, title: derivedTitle, engine, lang, page: Number(page) || 1 },
            })
            setJob(data.job)
            setTick(Date.now())
          } catch (error) {
            flash(`${t('notice.runFailed')}：${error.message}`, true)
          } finally {
            setBusy(false)
          }
        }

        const cancel = async () => {
          try {
            await api('/cancel', { method: 'POST', body: {} })
            flash(t('notice.cancelled'))
          } catch (error) {
            flash(error.message, true)
          }
        }

        const openFolder = async (which = 'output') => {
          const target = typeof which === 'string' ? which : 'output'
          try {
            await api('/open-folder', { method: 'POST', body: { which: target } })
            flash(t('notice.folderOpened'))
          } catch (error) {
            flash(`${t('notice.folderFailed')}：${error.message}`, true)
          }
        }

        const startSetup = async () => {
          setSetupBusy(true)
          setNotice('')
          try {
            const data = await api('/setup', { method: 'POST', body: { model: setupModel } })
            setJob(data.job)
            setTick(Date.now())
          } catch (error) {
            flash(`${t('setup.failed')}：${error.message}`, true)
          } finally {
            setSetupBusy(false)
          }
        }

        const openRecent = async (name) => {
          try {
            const data = await api(`/file?name=${encodeURIComponent(name)}`)
            setRecentPick(data)
          } catch (error) {
            flash(`${t('notice.fileFailed')}：${error.message}`, true)
          }
        }

        const statusPill = () => {
          if (!status) return h('span', { className: 'vtd-pill' }, h('i', { className: 'vtd-dot' }), statusError ? t('status.notReady') : t('status.checking'))
          const ok = status.ready
          return h('button', { type: 'button', className: 'vtd-pill', onClick: () => setShowChecks((value) => !value), title: t('status.checks') },
            h('i', { className: `vtd-dot ${ok ? 'ok' : 'warn'}` }),
            ok ? t('status.ready') : t('status.notReady'))
        }

        const checksPanel = () => {
          if (!showChecks || !status) return null
          const labels = {
            python: t('check.python'), venv: t('check.venv'), deps: t('check.deps'),
            whisper: t('check.whisper'), sensevoice: t('check.sensevoice'),
            douyinCookie: t('check.douyinCookie'), xhsCookie: t('check.xhsCookie'),
          }
          return h('div', { className: 'vtd-card', style: { marginTop: -6 } },
            h('div', { className: 'vtd-card-head' }, h('span', { className: 'vtd-card-title' }, t('status.checks')),
              h('span', { className: 'vtd-spacer' }),
              h('button', { type: 'button', className: 'vtd-ghost', onClick: () => loadStatus(t('notice.rechecked')), disabled: checking }, checking ? t('status.checking') : t('status.refresh'))),
            h('div', { className: 'vtd-checks' }, (status.checks || []).map((check) =>
              h('div', { className: 'vtd-check', key: check.id },
                h('i', { className: `vtd-dot ${check.ok ? 'ok' : 'err'}` }),
                h('span', null, labels[check.id] || check.id),
                h('span', { className: 'vtd-path' }, check.detail || '')))))
        }

        const setupCard = () => {
          if (!status) return null
          const setupJob = job && job.kind === 'setup' ? job : null
          const runningSetup = Boolean(setupJob && setupJob.state === 'running')
          const failedSetup = Boolean(setupJob && setupJob.state === 'failed')
          const doneSetup = Boolean(setupJob && setupJob.state === 'done')
          if (status.ready && !runningSetup && !failedSetup && !doneSetup && !forceSetup) return null
          if (status.platform && status.platform !== 'win32') {
            return h('div', { className: 'vtd-card' }, h('div', { className: 'vtd-card-head' },
              h('span', { className: 'vtd-card-title' }, t('setup.title'))),
              h('div', { className: 'vtd-hint' }, t('setup.needWindows')))
          }
          const pickModel = (model) => {
            setSetupModel(model)
            if (setupJob && setupJob.state === 'done') {
              setForceSetup(true)
              setJob(null)
            }
          }
          const elapsed = setupJob ? formatElapsed((setupJob.endedAt || tick) - setupJob.startedAt) : ''
          return h('div', { className: 'vtd-card' },
            h('div', { className: 'vtd-card-head' },
              h('span', { className: 'vtd-card-title' }, t('setup.title')),
              runningSetup ? h('span', { className: 'vtd-chip' }, `${t('setup.running')} · ${elapsed}`) : null,
              doneSetup ? h('span', { className: 'vtd-chip vtd-ok' }, t('setup.done')) : null,
              h('span', { className: 'vtd-spacer' }),
              runningSetup ? h('button', { type: 'button', className: 'vtd-btn danger', onClick: cancel }, t('job.cancel')) : null,
              status.ready && !runningSetup ? h('button', {
                type: 'button', className: 'vtd-ghost',
                onClick: () => {
                  setForceSetup(false)
                  if (job && job.kind === 'setup') setJob(null)
                },
              }, t('setup.close')) : null),
            h('div', { className: 'vtd-hint', style: { marginBottom: 12 } }, t('setup.hint')),
            h('div', { className: 'vtd-label' }, t('setup.model')),
            h('div', { className: 'vtd-setup-models' },
              h('label', { className: 'vtd-check' },
                h('input', {
                  type: 'radio', name: 'vtd-setup-model', checked: setupModel === 'whisper',
                  onChange: () => pickModel('whisper'), disabled: runningSetup,
                }),
                t('setup.whisper')),
              h('label', { className: 'vtd-check' },
                h('input', {
                  type: 'radio', name: 'vtd-setup-model', checked: setupModel === 'sensevoice',
                  onChange: () => pickModel('sensevoice'), disabled: runningSetup,
                }),
                t('setup.sensevoice'))),
            h('div', { className: 'vtd-actions', style: { marginTop: 12 } },
              h('button', {
                type: 'button', className: 'vtd-btn primary',
                onClick: startSetup, disabled: runningSetup || setupBusy || doneSetup,
              }, runningSetup ? t('setup.starting') : failedSetup ? t('setup.retry') : doneSetup ? t('setup.doneButton') : t('setup.start'))),
            setupJob && setupJob.state !== 'done' ? h('div', null,
              h('div', { className: 'vtd-label', style: { marginTop: 12 } }, t('setup.log')),
              h('pre', { className: 'vtd-log', ref: logRef }, (setupJob.lines || []).join('\n') || t('job.logEmpty')),
              failedSetup ? h('div', { className: 'vtd-notice err', style: { marginTop: 10 } }, setupJob.error || t('setup.failed')) : null) : null,
            setupJob && setupJob.state === 'done' ? h('div', { className: 'vtd-notice', style: { marginTop: 10 } }, t('setup.done')) : null)
        }

        const stepper = () => {
          const labels = [t('job.stage.0'), t('job.stage.1'), t('job.stage.2'), t('job.stage.3')]
          return h('div', { className: 'vtd-steps' }, labels.map((label, index) => {
            const cls = job && job.state === 'done' ? 'done' : index < currentStage ? 'done' : index === currentStage ? 'active' : ''
            return h('span', { className: `vtd-step ${cls}`, key: label }, h('i'), label)
          }))
        }

        const runCard = () => {
          if (!legalAccepted) {
            return h('div', { className: 'vtd-card' },
              h('div', { className: 'vtd-card-head' }, h('span', { className: 'vtd-card-title' }, t('legal.title'))),
              h('div', { className: 'vtd-hint', style: { lineHeight: 1.7 } }, t('legal.body')),
              h('div', { className: 'vtd-hint', style: { marginTop: 8 } }, t('legal.note')),
              h('div', { className: 'vtd-actions', style: { marginTop: 12 } },
                h('button', {
                  type: 'button', className: 'vtd-btn primary',
                  onClick: () => {
                    try { localStorage.setItem('vtd-legal-accepted', '1') } catch { /* ignore */ }
                    setLegalAccepted(true)
                  },
                }, t('legal.accept'))))
          }
          const needDouyin = platform === 'douyin' && status && status.checks && !(status.checks.find((c) => c.id === 'douyinCookie') || {}).ok
          const needXhs = platform === 'xiaohongshu' && status && status.checks && !(status.checks.find((c) => c.id === 'xhsCookie') || {}).ok
          const platformKey = `run.platform.${platform}`
          return h('div', { className: 'vtd-card' },
            h('div', { className: 'vtd-card-head' },
              h('span', { className: 'vtd-card-title' }, t('run.cardTitle')),
              platform !== 'local' || source ? h('span', { className: 'vtd-chip' }, t(platformKey)) : null),
            h('label', { className: 'vtd-field' },
              h('span', { className: 'vtd-label' }, t('run.source')),
              h('textarea', {
                className: 'vtd-area', rows: 2, value: source, spellCheck: false,
                placeholder: t('run.sourcePlaceholder'),
                onChange: (event) => setSource(event.target.value),
                disabled: running,
              })),
            needDouyin ? h('div', { className: 'vtd-note vtd-err' }, '· ', t('run.needDouyin')) : null,
            needXhs ? h('div', { className: 'vtd-note vtd-err' }, '· ', t('run.needXhs')) : null,
            platform === 'douyin' || platform === 'xiaohongshu'
              ? h('div', { className: 'vtd-note' }, '· ', t('run.loginWarning')) : null,
            h('div', { className: 'vtd-row' },
              h('label', { className: 'vtd-field' },
                h('span', { className: 'vtd-label' }, t('run.engine')),
                h('select', {
                  className: 'vtd-select', value: engine,
                  onChange: (event) => setEngine(event.target.value), disabled: running,
                },
                  h('option', { value: 'auto' }, t('run.engineAuto')),
                  h('option', { value: 'whisper' }, t('run.engineWhisper')),
                  h('option', { value: 'sensevoice' }, t('run.engineSense')))),
              h('label', { className: 'vtd-field' },
                h('span', { className: 'vtd-label' }, t('run.lang')),
                h('select', {
                  className: 'vtd-select', value: lang,
                  onChange: (event) => setLang(event.target.value), disabled: running,
                },
                  h('option', { value: '' }, t('run.langAuto')),
                  h('option', { value: 'zh' }, t('run.langZh')),
                  h('option', { value: 'en' }, t('run.langEn')))),
              h('label', { className: 'vtd-field' },
                h('span', { className: 'vtd-label' }, t('run.page')),
                h('input', {
                  className: 'vtd-input', type: 'number', min: 1, max: 200, value: page,
                  onChange: (event) => setPage(event.target.value), disabled: running || platform !== 'bilibili',
                }))),
            h('details', { className: 'vtd-details' },
              h('summary', null, t('run.advanced')),
              h('div', { className: 'vtd-label' }, t('run.dataDir')),
              h('div', { className: 'vtd-path', style: { marginBottom: 6 } }, (status && status.dataDir) || '—'),
              h('div', { className: 'vtd-hint' }, t('run.dataDirHint')),
              h('div', { className: 'vtd-actions' },
                h('button', { type: 'button', className: 'vtd-btn', onClick: () => openFolder('data') }, t('run.openData')),
                h('button', { type: 'button', className: 'vtd-btn', onClick: () => openFolder('cookies') }, t('run.openCookies')),
                h('button', { type: 'button', className: 'vtd-btn', onClick: () => setForceSetup(true) }, t('setup.change')),
                h('button', { type: 'button', className: 'vtd-ghost', onClick: () => loadStatus(t('notice.rechecked')), disabled: checking }, checking ? t('status.checking') : t('status.refresh')))),
            h('div', { className: 'vtd-actions', style: { marginTop: 14 } },
              h('button', { type: 'button', className: 'vtd-btn primary', onClick: start, disabled: running || busy || !(status && status.ready) },
                busy ? t('run.starting') : t('run.start')),
              h('span', { className: 'vtd-hint' }, status && status.ready ? t('run.noToken') : t('run.needSetup'))))
        }

        const jobCard = () => {
          if (!job || job.kind !== 'run') return null
          if (job.state === 'running') {
            const elapsed = formatElapsed((job.endedAt || tick) - job.startedAt)
            return h('div', { className: 'vtd-card' },
              h('div', { className: 'vtd-card-head' },
                h('span', { className: 'vtd-card-title' }, t('job.running')),
                h('span', { className: 'vtd-chip' }, t('job.elapsed', { t: elapsed })),
                h('span', { className: 'vtd-spacer' }),
                h('button', { type: 'button', className: 'vtd-btn danger', onClick: cancel, disabled: job.state !== 'running' }, t('job.cancel'))),
              stepper(),
              h('div', { className: 'vtd-meter running' }, h('i')),
              h('div', { className: 'vtd-label' }, t('job.log')),
              h('pre', { className: 'vtd-log', ref: logRef }, (job.lines && job.lines.length ? job.lines.join('\n') : t('job.logEmpty'))))
          }
          if (job.state === 'failed' || job.state === 'cancelled') {
            return h('div', { className: 'vtd-card' },
              h('div', { className: 'vtd-card-head' },
                h('span', { className: `vtd-card-title ${job.state === 'failed' ? 'vtd-err' : ''}` }, job.state === 'failed' ? t('result.failed') : t('result.cancelled')),
                h('span', { className: 'vtd-spacer' }),
                h('button', { type: 'button', className: 'vtd-btn', onClick: () => setJob(null) }, t('result.again'))),
              h('div', { className: 'vtd-path', style: { marginBottom: 8 } }, job.error || ''),
              h('pre', { className: 'vtd-log', ref: logRef }, (job.lines || []).slice(-80).join('\n')),
              h('div', { className: 'vtd-actions' },
                h('button', { type: 'button', className: 'vtd-btn', onClick: () => openFolder('output') }, t('result.openFolder'))))
          }
          const meta = job.meta || {}
          const text = (preview && preview.text) || ''
          const displayText = cleanTranscript(text) || text
          const lines = displayText.split('\n')
          const clipped = showAll || lines.length <= 60 ? displayText : lines.slice(0, 60).join('\n')
          return h('div', { className: 'vtd-card' },
            h('div', { className: 'vtd-card-head' },
              h('span', { className: 'vtd-card-title vtd-ok' }, t('result.done')),
              h('span', { className: 'vtd-spacer' }),
              h('button', { type: 'button', className: 'vtd-btn', onClick: () => { setJob(null); setPreview(null) } }, t('result.again'))),
            h('div', { className: 'vtd-result-title' }, meta.title || job.outputName || ''),
            job.warning === 'no-speech' ? h('div', { className: 'vtd-notice', style: { marginTop: 10 } }, t('result.noSpeech')) : null,
            h('div', { className: 'vtd-stats' },
              meta.sentences ? h('div', { className: 'vtd-stat' }, h('b', null, meta.sentences), h('span', null, t('result.unit.sentences'))) : null,
              meta.duration ? h('div', { className: 'vtd-stat' }, h('b', null, meta.duration), h('span', null, t('result.unit.duration'))) : null,
              meta.engine ? h('div', { className: 'vtd-stat' }, h('b', { style: { fontSize: 13 } }, meta.engine), h('span', null, t('result.unit.engine'))) : null),
            h('div', { className: 'vtd-label' }, t('result.output')),
            h('div', { className: 'vtd-path', style: { marginBottom: 12 } }, job.output || job.outputName || ''),
            h('div', { className: 'vtd-actions', style: { marginBottom: 8 } },
              h('button', { type: 'button', className: 'vtd-btn', onClick: () => copyText(text, 'text') },
                copiedKey === 'text' ? t('notice.copiedShort') : copyErrorKey === 'text' ? t('notice.copyFailedShort') : t('result.copyText')),
              h('button', { type: 'button', className: 'vtd-btn', onClick: () => copyText(reviewPrompt(), 'prompt') },
                copiedKey === 'prompt' ? t('notice.copiedShort') : copyErrorKey === 'prompt' ? t('notice.copyFailedShort') : t('result.copyPrompt')),
              h('button', { type: 'button', className: 'vtd-btn', onClick: openReview }, t('result.openReview')),
              h('button', { type: 'button', className: 'vtd-btn', onClick: () => openFolder('output') }, t('result.openFolder'))),
            h('div', { className: 'vtd-hint', style: { marginBottom: 12 } }, t('result.copyHint')),
            h('div', { className: 'vtd-label' }, t('result.preview')),
            h('pre', { className: `vtd-pre ${showAll ? '' : 'short'}` }, clipped || t('result.noPreview')),
            lines.length > 60 ? h('div', { className: 'vtd-actions', style: { marginTop: 8 } },
              h('button', { type: 'button', className: 'vtd-ghost', onClick: () => setShowAll((value) => !value) },
                showAll ? t('result.collapse') : t('result.expand'))) : null)
        }

        const recentTab = () => {
          const outputs = (status && status.outputs) || []
          if (recentPick) {
            return h('div', { className: 'vtd-card' },
              h('div', { className: 'vtd-card-head' },
                h('button', { type: 'button', className: 'vtd-ghost', onClick: () => setRecentPick(null) }, '← ' + t('recent.back')),
                h('span', { className: 'vtd-card-title' }, recentPick.name)),
              h('div', { className: 'vtd-path', style: { marginBottom: 10 } }, (recentPick.meta && recentPick.meta.title) || ''),
              recentPick.meta && recentPick.meta.sentences === 0 ? h('div', { className: 'vtd-notice', style: { marginBottom: 10 } }, t('result.noSpeech')) : null,
              h('pre', { className: 'vtd-pre' }, cleanTranscript(recentPick.text) || recentPick.text || ''))
          }
          if (!outputs.length) {
            return h('div', { className: 'vtd-card vtd-empty' }, h('b', null, t('recent.empty')), t('recent.emptyHint'))
          }
          return h('div', { className: 'vtd-card' },
            h('div', { className: 'vtd-card-head' },
              h('span', { className: 'vtd-card-title' }, t('tab.recent')),
              h('span', { className: 'vtd-chip' }, t('recent.count', { n: outputs.length })),
              h('span', { className: 'vtd-spacer' }),
              h('button', { type: 'button', className: 'vtd-ghost', onClick: () => openFolder('output') }, t('result.openFolder'))),
            h('div', { className: 'vtd-list' }, outputs.map((item) =>
              h('button', { type: 'button', className: 'vtd-item', key: item.name, onClick: () => openRecent(item.name) },
                h('span', { className: 'vtd-item-name' }, item.name),
                h('span', { className: 'vtd-item-meta' },
                  item.meta && item.meta.sentences === 0
                    ? h('span', { className: 'vtd-warn' }, t('recent.noSpeech'))
                    : item.meta && item.meta.sentences
                      ? h('span', null, `${item.meta.sentences} ${t('result.unit.sentences')}`)
                      : null,
                  h('span', null, formatSize(item.size)),
                  h('span', null, formatDate(item.mtime)))))))
        }

        const guideTab = () => h('div', { className: 'vtd-guide' },
          h('div', { className: 'vtd-card vtd-token' },
            h('h3', { style: { marginTop: 0 } }, t('guide.tokenTitle')),
            h('p', null, t('guide.token1')),
            h('p', null, t('guide.token2'))),
          h('div', { className: 'vtd-card' },
            h('p', { style: { marginTop: 0 } }, t('guide.intro')),
            h('ol', null,
              h('li', null, t('guide.step1')),
              h('li', null, t('guide.step2')),
              h('li', null, t('guide.step3')),
              h('li', null, t('guide.step4')))),
          h('div', { className: 'vtd-card' },
            h('h3', { style: { marginTop: 0 } }, t('guide.dataTitle')),
            h('p', null, t('guide.data1'))),
          h('div', { className: 'vtd-card' },
            h('h3', { style: { marginTop: 0 } }, t('guide.platformTitle')),
            h('table', { className: 'vtd-table' },
              h('thead', null, h('tr', null, h('th', null, ''), h('th', null, ''))),
              h('tbody', null,
                h('tr', null, h('td', null, t('guide.platform.bilibili')), h('td', { className: 'vtd-ok' }, t('guide.status.yes'))),
                h('tr', null, h('td', null, t('guide.platform.toutiao')), h('td', { className: 'vtd-ok' }, t('guide.status.yes'))),
                h('tr', null, h('td', null, t('guide.platform.xhs')), h('td', { className: 'vtd-warn' }, t('guide.status.cookie'))),
                h('tr', null, h('td', null, t('guide.platform.douyin')), h('td', { className: 'vtd-warn' }, t('guide.status.browser'))),
                h('tr', null, h('td', null, t('guide.platform.local')), h('td', { className: 'vtd-ok' }, t('guide.status.local'))),
                h('tr', null, h('td', null, t('guide.platform.video号')), h('td', { className: 'vtd-err' }, t('guide.status.no')))))),
          h('div', { className: 'vtd-card' },
            h('h3', { style: { marginTop: 0 } }, t('guide.cookieTitle')),
            h('ol', null,
              h('li', null, t('guide.cookie1')),
              h('li', null, t('guide.cookie2')),
              h('li', null, t('guide.cookie3')),
              h('li', null, t('guide.cookie4')))),
          h('div', { className: 'vtd-card' },
            h('h3', { style: { marginTop: 0 } }, t('guide.rulesTitle')),
            h('ul', null,
              h('li', null, t('guide.rule1')),
              h('li', null, t('guide.rule2')),
              h('li', null, t('guide.rule3')),
              h('li', null, t('guide.rule4')))),
          h('div', { className: 'vtd-card' },
            h('h3', { style: { marginTop: 0 } }, t('guide.failTitle')),
            h('p', null, t('guide.fail1'))),
          h('div', { className: 'vtd-card' },
            h('h3', { style: { marginTop: 0 } }, t('guide.safetyTitle')),
            h('ul', null,
              h('li', null, t('guide.safety1')),
              h('li', null, t('guide.safety2')),
              h('li', null, t('guide.safety3')),
              h('li', null, t('guide.safety4')))),
          h('div', { className: 'vtd-card' },
            h('h3', { style: { marginTop: 0 } }, t('guide.privacyTitle')),
            h('p', null, t('guide.privacy1'))))

        return h('div', { className: 'vtd-root' },
          h('style', null, CSS),
          h('div', { className: 'vtd-wrap' },
            h('div', { className: 'vtd-head' },
              h('div', { className: 'vtd-logo' }, h(BigIcon)),
              h('div', null,
                h('h1', { className: 'vtd-title' }, t('app.title')),
                h('p', { className: 'vtd-sub' }, t('app.subtitle'))),
              h('div', { className: 'vtd-head-right' }, statusPill())),
            checksPanel(),
            setupCard(),
            notice ? h('div', { className: `vtd-toast ${noticeErr ? 'err' : ''}`, role: 'status' }, notice) : null,
            statusError ? h('div', { className: 'vtd-notice err' }, `${t('notice.statusFailed')}：${statusError}`) : null,
            h('div', { className: 'vtd-tabs' },
              h('button', { type: 'button', className: `vtd-tab ${tab === 'run' ? 'on' : ''}`, onClick: () => setTab('run') }, t('tab.run')),
              h('button', { type: 'button', className: `vtd-tab ${tab === 'recent' ? 'on' : ''}`, onClick: () => setTab('recent') }, t('tab.recent')),
              h('button', { type: 'button', className: `vtd-tab ${tab === 'guide' ? 'on' : ''}`, onClick: () => setTab('guide') }, t('tab.guide'))),
            tab === 'run' ? h('div', null, runCard(), jobCard()) : null,
            tab === 'recent' ? recentTab() : null,
            tab === 'guide' ? guideTab() : null))
      }

      ctx.slots.inject('sidebar.panellist', () =>
        ctx.slots.register({ name: 'sidebar.panellist', id: PANEL, order: 7, label: () => (getLang() === 'en' ? 'Transcript extraction' : '视频逐字稿提取') }, Icon))
      ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL }, Panel))
    }

    const module = { exports: {} }
    Object.defineProperty(module.exports, Symbol.toStringTag, { value: 'Module' })
    module.exports.isPlugin = true
    module.exports.inject = ['slots']
    module.exports.apply = apply
    return module.exports
  },
})
