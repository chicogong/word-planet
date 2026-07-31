# Word Planet（单词星球）

[word.aimake.cc](https://word.aimake.cc) 是一个面向英语学习者的词根与词族探索工具。

## 当前产品

- 500 个经过结构校验的词根页面，以及 228 个多词根交汇词索引。
- 实时搜索词根、派生词和中文释义。
- 词根故事、拆词结构、浏览器发音、视觉联想卡与拖拽组词小游戏。
- 点亮进度只保存在当前浏览器。
- 首页星图首次渲染 40 个词根，可每次继续展开 40 个，避免一次创建 500 张卡片。

`imagePrompt` 是构建素材时使用的内部字段，不属于学习内容，不应直接出现在用户界面。

## 数据与构建

词根数据位于 `src/data/roots/`。任何数据修改都必须通过校验：

```bash
npm run validate
npm run validate:strict
```

## 本地开发与验证

```bash
npm install
npm run dev
npm run lint
npm run validate
npm run build
```

## 技术栈

Next.js 16 · React 19 · Tailwind CSS 4 · Framer Motion
