# 🌌 参与共建《万词星图》(OmniStar Vocab)

欢迎来到 **OmniStar Vocab** 的开源数据引擎！
本项目致力于通过“**端侧 AI + 词根图谱 + 真实语境**”彻底颠覆成人的英语词汇习得方式。

我们**没有传统的后端数据库**。所有的词汇和图谱结构都由极其干净的 JSON 驱动。
这意味着：**任何懂英语和 GitHub 的极客，都可以直接通过提交 Pull Request (PR) 来为全球用户点亮一颗新的“词汇星辰”。**

---

## 🛠️ 如何贡献词库？

所有的词根数据都存放在 `src/data/roots/` 目录下。每一个词根对应一个 `.json` 文件。

### 第一步：Fork 本仓库
点击右上角的 Fork，将仓库克隆到你自己的账号下。

### 第二步：创建或修改 JSON 文件
进入 `src/data/roots/` 目录。如果你想添加一个新的词根（例如 `tract` - 拉/拖），请新建一个 `tract.json`。

**数据规范 (Schema) 如下：**

```json
{
  "root": "tract",
  "meaning": "pull, drag (拉，拖)",
  "origin": "Latin",
  "derivatives": [
    {
      "word": "attract",
      "level": "B1",
      "translation": "吸引",
      "context_sentence": "Bright colors usually ___ insects to the flowers.",
      "expected_audio_target": "attract",
      "breakdown": "at (to) + tract (pull) = pull towards"
    },
    {
      "word": "distract",
      "level": "B2",
      "translation": "分心，转移",
      "context_sentence": "Don't let the noise ___ you from your work.",
      "expected_audio_target": "distract",
      "breakdown": "dis (apart) + tract (pull) = pull apart"
    }
  ]
}
```

### ⚠️ 语境句子 (Context Sentence) 的铁律
为了配合我们的端侧语音 AI 识别，`context_sentence` 字段必须遵循以下规则：
1. 必须是一个**真实、地道**的英文句子，不要生拼硬凑。
2. 目标单词出现的地方，必须用三个下划线 `___` 挖空。
3. `expected_audio_target` 必须是用户应该对麦克风读出的那个**准确的单词原形或变形**。

### 第三步：提交 PR (Pull Request)
确认你的 JSON 格式正确无误后，提交 PR。我们的 Reviewer 会在 24 小时内进行合并。
一旦合并，你的词根数据就会立刻通过 Vercel 构建，全球的用户都可以在他们的星图上看到你贡献的单词节点！

## 🌟 共建者荣誉
凡是成功合并 PR 的贡献者，你的 GitHub ID 将会被永久铭刻在主页的“文明基石 (Contributors)” 名单中。

Let's hack the vocabulary universe together!
