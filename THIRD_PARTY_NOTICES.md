# 第三方组件与模型许可 / Third-Party Notices

本项目的插件代码使用 MIT 许可（见 `LICENSE`）。**MIT 只覆盖本项目自己的代码，不覆盖下列依赖和模型。**

这些依赖/模型由首次准备在使用者本机下载，不随 npm 包分发；使用者仍需遵守各自的许可。

## 运行时依赖

| 组件 | 许可 | 项目 |
|---|---|---|
| faster-whisper | MIT | https://github.com/SYSTRAN/faster-whisper |
| CTranslate2 | MIT | https://github.com/OpenNMT/CTranslate2 |
| yt-dlp | Unlicense | https://github.com/yt-dlp/yt-dlp |
| Playwright | Apache-2.0 | https://github.com/microsoft/playwright |
| NumPy | BSD-3-Clause | https://numpy.org |
| imageio-ffmpeg | BSD-2-Clause | https://github.com/imageio/imageio-ffmpeg |
| sherpa-onnx | Apache-2.0 | https://github.com/k2-fsa/sherpa-onnx |
| onnxruntime | MIT | https://github.com/microsoft/onnxruntime |
| PyAV（如安装） | BSD-3-Clause | https://github.com/PyAV-Org/PyAV |

### FFmpeg

`imageio-ffmpeg` 会提供 FFmpeg 可执行文件。FFmpeg 的许可取决于具体构建，通常为 **LGPL-2.1+ 或 GPL**。它由 pip 在用户本机安装，不由本项目重新分发。相关条款见 https://ffmpeg.org/legal.html 。

## 模型

| 模型 | 权重许可 | 来源 |
|---|---|---|
| Whisper large-v3-turbo（CT2 转换） | MIT | https://huggingface.co/deepdml/faster-whisper-large-v3-turbo-ct2 |
| SenseVoice Small（sherpa-onnx 导出） | **FunASR Model Open Source License Agreement v1.1**（不是 OSI 标准开源许可；代码部分 Apache-2.0） | https://github.com/modelscope/FunASR/blob/main/MODEL_LICENSE |

SenseVoice 的权重许可可能对商用、再分发、署名有额外要求。下载/使用前请阅读上面的许可全文；如果你不接受，请在首次准备时选择 Whisper。

## 完整性说明

模型文件从 Hugging Face 或镜像下载，当前版本**没有对模型文件做 SHA256 校验**。请使用可信网络和你配置的官方/镜像端点；对供应链完整性要求高的场景，建议自行校验模型文件哈希。

## 商标

DeepSeek Harness、B站、抖音、小红书、今日头条等名称和商标归各自权利人所有。本项目与它们没有隶属、合作、授权或背书关系。
