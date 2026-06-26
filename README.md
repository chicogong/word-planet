# Word Planet 🪐

> AI 词根拆词学习器，看懂每个英语单词的 DNA。

Word Planet (单词星球) 是 **Aimake Universe** 旗下的开源英语学习工具，专为 12 岁以上学生、程序员和英语学习者设计。我们坚信，记忆单词不应是死记硬背，而是像拆解积木一样，通过理解词根词缀（Word DNA）来构建庞大的词汇星系。

## 🌟 核心理念 (Core Philosophy)

*   **开源共建 (Open Data)**: 我们鼓励社区共同维护词根、词缀和词族数据库。每个人都可以贡献一条有趣的词源故事。
*   **本地优先 (Local-first)**: 学习进度、已点亮的词根星球，统统保存在你的浏览器本地（Local Storage）。我们不收集你的隐私。
*   **极致纯净 (Ad-free & Login-free)**: 永远没有弹窗广告，没有繁琐的注册登录流程，打开即学。
*   **可视化 (Visual Learning)**: 用星系图的形式展现同根词，直观感受语言的演变逻辑。

## 🚀 Aimake 产品矩阵

*   [Brain Planet (脑力星球)](https://kids.aimake.cc) - 3–12 岁儿童益智启蒙乐园
*   **Word Planet (单词星球)** - 本项目，AI 词汇拆解与词根探索
*   [Aimake 主站](https://aimake.cc) - 开源学习宇宙入口 (即将上线)

## 🛠️ 技术栈 (Tech Stack)

*   框架: Next.js 15 (App Router)
*   样式: Tailwind CSS 4
*   部署: 纯静态导出 (Static Export) / Vercel
*   数据库: 无 (Local Storage + 静态 JSON 词库)

## 🤝 如何参与共建 (How to Contribute)

我们非常欢迎来自社区的贡献！即使你不懂写代码，也可以通过补充“词库”来参与共建。

### 1. 贡献词根数据 (Data Contribution)
单词星球的核心是一个静态的词源数据库。你可以参照 `src/data/roots/` 下的 JSON 格式，提交新的词根数据：

```json
{
  "id": "struct",
  "origin": "Latin",
  "meaning": ["build", "assemble", "构造", "建立"],
  "story": "来源于拉丁语 struere，想象工人们正在一层层把砖块堆叠起来。",
  "derivatives": [
    { "word": "construct", "prefix": "con-", "suffix": "", "meaning": "建设" },
    { "word": "destruction", "prefix": "de-", "suffix": "-ion", "meaning": "破坏" }
  ]
}
```

### 2. 代码与特性贡献 (Code Contribution)
欢迎提交 PR 来优化 UI 组件、增加新的可视化效果或修复 Bug。请确保在提交前运行 `npm run lint`。

---

## 📜 许可协议 (License)

本项目采用 [MIT License](LICENSE) 协议开源。我们希望通过开源，为世界各地的学习者提供一款纯粹、好用的词汇学习工具。
