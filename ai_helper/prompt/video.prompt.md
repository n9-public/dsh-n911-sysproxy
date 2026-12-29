
# 视频

## 本地环境
- Windows 11
- Deepseek Harness
- 豆包Agent
- Workbuddy
- 本地Chrome浏览器路径`D:\X-Program\YSBrowser\ysb14\Chrome-bin\chrome_ysb14.exe --remote-debugging-port=9222`,已经支持CDP
- `~/.dsh/skills`有技能包，包括视频制作的`https://github.com/JustChenk/vibe-video-skills`技能集合
- `ai_helper\video\tools`已经有安装技能相关依赖工具

## DSH插件介绍

- 插件名称`dsh-n911-sysproxy`，专门给Deepseek Harness做的一个插件
- 插件源码仓库地址[https://github.com/n9-public/dsh-n911-sysproxy](https://github.com/n9-public/dsh-n911-sysproxy)

## 插件应用场景
- `Windows 10/11`操作系统里
- 通过本地代理，能下载被墙的网络链接资源

## 插件解决什么问题痛点
- github或者其他海外资源被大陆限制，导致无法下载资源，比如安装插件失败，截屏参考图片
- 通过`dsh-n911-sysproxy`可以直接使用Windows系统代理，无感绕过被墙限制，极大增加了体感

## 视频观察目标对象
- 初次接触Deepseek Harness的群体
- 短视频平台, 抖音、小红书、快手、bilibli等分享渠道

## 截屏
- `ai_helper\pic\大陆直连-插件安装失败-详情.png` 安装失败的痛点
- `ai_helper\pic\安装任意插件成功.png`, 安装上`dsh-n911-sysproxy`后，安装其他插件很流畅丝滑
- `ai_helper\pic\v2rayN-接管系统代理-绕过大陆.png`本地代理设置样本截图


## 视频风格
-  使用 /chengfeng-video-huamian 技能  制作一个 30秒左右插件宣传视频，重点看风格要求和约定，理解并调用。先从19个风格里根据理解选择1个最佳的风格制作视频
- 不需要讲插件原理，重点讲解痛点和解决痛点

## 一些灵感感悟
- "用Deepseek Harness"一切皆为插件，第一个插件推荐安装这个`dsh-n911-sysproxy`，有了它后面任何插件都能成功安装
- 视频要使用logo,`ai_helper\pic\deepseek-logo.jpg`

## 其他要求
- 视频时长整体控制在30s左右
- 音频口播不能直接照搬分镜文案，需要口语化，并和分镜保持平滑过渡，减少AI味
- 音频参考音色目录`ai_helper\音色`,我后面会要求使用具体哪个音色，根据口播文案，用第三方生成视频里的音频文件
- 如果使用`playwright`，请自己调用本地Chrome浏览器,CDP操作
- 受众：刚开始做 AI 视频的内容编辑。
- 只讲一个知识点：先确定画面风格，再投入完整制作。
- 必须看见的变化：同一段文案产生多个 3 秒样片，选中一个后扩展成片。
- 结论：先验收样片，减少整条返工。
- 先生成风格筛选页并停下，等我选好再做完整片。
- 数据、引用和专有名词必须沿用我给的材料，不要自行编造。

## 约束
- 视频相关产出放到`ai_helper\video`
- 音频相关产出放到`ai_helper\voice`
- AI报告文档产出放到`ai_helper\docs`

## 需求
- 使用`chengfeng-video-huamian`相关技能，一步一步来产出
- 需要一个音频口播文案，视频和口播文案整体控制时长在30s
- 视频产出分辨率是1080x1920,适用于短视频APP场景
- 口播文案我会丢给第三方云服务来生成音频，方便后期整合到视频内
