/* Hushtype Toolbar Scripts Guide — Bilingual Ground-Truth Data */
window.HT_SCRIPTS_DATA = (() => {
  const DEFAULT_AI_POLISH_PROMPT = [
    "Polish the selected text for grammar, punctuation, clarity, and natural flow while strictly preserving its original language, meaning, factual details, numbers, URLs, code snippets, and tone.",
    "Tighten awkward or wordy phrasing without adding commentary, greetings, or markdown wrappers.",
    "Return only the polished text."
  ].join("\n");

  const PERMISSION_META = {
    textRead: {
      id: "textRead",
      tone: "local",
      en: "Read nearby & selected text",
      zh: "读取光标附近与选中文字",
      tokens: ["beforeCursor", "afterCursor", "selectedText", "hasSelection", "inputTraits", "fieldTraits"],
      noteEn: "Reads text around the insertion point, current selection, or public text-field traits.",
      noteZh: "读取光标前后文字、当前选区或输入框公开属性。"
    },
    textWrite: {
      id: "textWrite",
      tone: "local",
      en: "Edit text & move cursor",
      zh: "编辑文字与移动光标",
      tokens: ["insert", "replaceSelection", "deleteBackward", "moveCursor", "jumpToLineStart", "jumpToLineEnd"],
      noteEn: "Queues atomic host text edits or cursor moves; text edits record a single-step Undo pill.",
      noteZh: "按顺序排入宿主文字修改或光标移动；改字操作会记录候选栏单步撤销胶囊。"
    },
    clipboard: {
      id: "clipboard",
      tone: "local",
      en: "Clipboard access",
      zh: "剪贴板访问",
      tokens: ["clipboard", "clipboardHistory", "setClipboard"],
      noteEn: "Reads system pasteboard / local clipboard history or writes plain text to the pasteboard.",
      noteZh: "读取系统粘贴板或键盘本地剪贴板历史，或向系统粘贴板写入纯文本。"
    },
    phrases: {
      id: "phrases",
      tone: "local",
      en: "Read saved phrases",
      zh: "读取常用语",
      tokens: ["phrases"],
      noteEn: "Reads saved snippets from Hushtype's Phrases list.",
      noteZh: "读取 Hushtype「常用语」列表中保存的文本片段。"
    },
    storage: {
      id: "storage",
      tone: "local",
      en: "Script local storage",
      zh: "脚本独立键值存储",
      tokens: ["storage"],
      noteEn: "Persists up to 64 keys / 64 KB isolated to this script ID only.",
      noteZh: "仅限当前脚本 ID 独占的持久化字典（上限 64 个键 / 64 KB）。"
    },
    ai: {
      id: "ai",
      tone: "ai",
      en: "Run AI model",
      zh: "调用 AI 模型",
      tokens: ["ai.run"],
      noteEn: "Sends prompt and input via Hushtype's Keychain-backed provider bridge without exposing API keys.",
      noteZh: "经由宿主钥匙串桥接调用你配置的服务商模型，API 密钥绝不暴露给 JavaScript。"
    }
  };

  const PRESETS = [
    {
      id: "cursor-jump",
      slug: "cursor-jump",
      preset: true,
      kind: "local",
      name: { en: "Cursor Jump", zh: "光标快跳" },
      summary: {
        en: "Jump past brackets or toggle line start and end",
        zh: "跳过当前行右括号或引号，或在行首行尾切换"
      },
      whenToUse: {
        en: "Tap right after typing inside parentheses, quotes, or brackets to jump outside without reaching for arrow keys.",
        zh: "在括号或引号内打完字后轻点一次，直接跳出右闭合符号；若后面已无闭合符号，则在行尾与行首间切换。"
      },
      spotlightLines: [12, 14, 16],
      isCondensedPreview: true,
      fullLineCount: 17,
      previewSpotlightLines: [4, 5, 6],
      previewSource: [
        "const closers = \")]}\\\"'”’）】」』》>\";",
        "const lineAfter = (afterCursor || \"\").split(\"\\n\")[0];",
        "// Scan lineAfter for next closer (+1 -> step):",
        "if (step > 0) moveCursor(step);",
        "else if (lineAfter.length > 0) jumpToLineEnd();",
        "else jumpToLineStart();"
      ].join("\n"),
      source: [
        "// Jump past the next closing bracket/quote on this line, or toggle line end/start.",
        "const closers = \")]}\\\"'”’）】」』》>\";",
        "const lineAfter = (afterCursor || \"\").split(\"\\n\")[0];",
        "let step = 0;",
        "for (let i = 0; i < lineAfter.length; i++) {",
        "  if (closers.includes(lineAfter[i])) {",
        "    step = i + 1;",
        "    break;",
        "  }",
        "}",
        "if (step > 0) {",
        "  moveCursor(step);",
        "} else if (lineAfter.length > 0) {",
        "  jumpToLineEnd();",
        "} else {",
        "  jumpToLineStart();",
        "}"
      ].join("\n"),
      aiPrompt: "",
      aiModel: ""
    },
    {
      id: "insert-date-time",
      slug: "insert-date-time",
      preset: true,
      kind: "local",
      name: { en: "Insert Date & Time", zh: "插入日期与时间" },
      summary: {
        en: "Insert current local date and 24-hour time",
        zh: "插入本地日期与 24 小时时间，自动加中英空格"
      },
      whenToUse: {
        en: "Drops YYYY-MM-DD HH:mm at the cursor, replaces any active selection, and automatically pads adjacent Chinese/ASCII characters.",
        zh: "在光标处插入 YYYY-MM-DD HH:mm（有选区时直接替换），并在紧挨汉字时自动补足标准半角空格。"
      },
      spotlightLines: [2, 6],
      isCondensedPreview: false,
      previewSpotlightLines: [1, 5],
      previewSource: [
        "const stamp = `${date.isoDate} ${date.time24}`;",
        "if (hasSelection) {",
        "  replaceSelection(stamp);",
        "} else if (beforeCursor && !/\\s$/.test(beforeCursor)) {",
        "  insert(autoSpace(beforeCursor.slice(-1) + stamp).slice(1));",
        "} else {",
        "  insert(stamp);",
        "}"
      ].join("\n"),
      source: [
        "// Insert current local date and 24-hour time at cursor or over selection.",
        "const stamp = `${date.isoDate} ${date.time24}`;",
        "if (hasSelection) {",
        "  replaceSelection(stamp);",
        "} else if (beforeCursor && !/\\s$/.test(beforeCursor)) {",
        "  insert(autoSpace(beforeCursor.slice(-1) + stamp).slice(1));",
        "} else {",
        "  insert(stamp);",
        "}"
      ].join("\n"),
      aiPrompt: "",
      aiModel: ""
    },
    {
      id: "ai-polish",
      slug: "ai-polish",
      preset: true,
      kind: "ai",
      name: { en: "AI Polish", zh: "AI 文本整理" },
      summary: {
        en: "Polish selected text for grammar, clarity and flow",
        zh: "用专用提示词润色选区，保留原意、数字与链接"
      },
      whenToUse: {
        en: "Uses a dedicated written-text polishing prompt (separate from dictation cleanup) that tightens phrasing while keeping numbers, URLs, and tone intact.",
        zh: "使用专为书面文本整理设计的独立提示词（不复用听写优化提示词），删去啰嗦重复，同时严格保留原意、数字、网址与语气；你可随时修改。"
      },
      spotlightLines: [3, 4, 5, 6],
      isCondensedPreview: false,
      previewSpotlightLines: [2, 3, 4, 5],
      previewSource: [
        "if (hasSelection) {",
        "  const polished = await ai.run({",
        "    prompt: ai.prompt,",
        "    input: selectedText",
        "  });",
        "  if (polished) replaceSelection(polished);",
        "}"
      ].join("\n"),
      source: [
        "// Polish selected text using this script's AI prompt and model.",
        "if (hasSelection) {",
        "  const polished = await ai.run({",
        "    prompt: ai.prompt,",
        "    input: selectedText",
        "  });",
        "  if (polished) {",
        "    replaceSelection(polished);",
        "  }",
        "}"
      ].join("\n"),
      aiPrompt: DEFAULT_AI_POLISH_PROMPT,
      aiModel: ""
    }
  ];

  const RECIPES = [
    {
      id: "markdown-link",
      slug: "markdown-link",
      preset: false,
      kind: "local",
      name: { en: "Markdown Link", zh: "Markdown 链接" },
      summary: {
        en: "Wrap selection with clipboard URL",
        zh: "用剪贴板网址将选区包成 Markdown 链接"
      },
      whenToUse: {
        en: "Copy a URL, select link text in any editor, and tap once to turn it into [text](url). Falls back to inserting the URL when nothing is selected.",
        zh: "先拷贝网址，在任意编辑器中选中标题文字后轻点运行，立刻生成 [文字](网址)；未选中文字时直接插入网址。"
      },
      spotlightLines: [3],
      source: [
        "const url = (clipboard || \"\").trim();",
        "if (hasSelection && /^https?:\\/\\//i.test(url)) {",
        "  replaceSelection(`[${selectedText}](${url})`);",
        "} else if (url) {",
        "  insert(url);",
        "}"
      ].join("\n"),
      aiPrompt: "",
      aiModel: ""
    },
    {
      id: "auto-space-clean",
      slug: "auto-space-clean",
      preset: false,
      kind: "local",
      name: { en: "Auto-Space Text", zh: "中英文自动加空格" },
      summary: {
        en: "Add standard half-width spaces between Han and ASCII",
        zh: "为选中或剪贴板文本自动补充中英文空格"
      },
      whenToUse: {
        en: "Normalizes mixed Chinese/English copy offline (for example \"用iPhone拍3张\" -> \"用 iPhone 拍 3 张\").",
        zh: "完全离线整理中英混排段落（例如将「用iPhone拍3张」整理为「用 iPhone 拍 3 张」）；未选区时自动读取剪贴板。"
      },
      spotlightLines: [2, 4],
      source: [
        "if (hasSelection) {",
        "  replaceSelection(autoSpace(selectedText));",
        "} else if (clipboard) {",
        "  insert(autoSpace(clipboard));",
        "}"
      ].join("\n"),
      aiPrompt: "",
      aiModel: ""
    },
    {
      id: "toggle-traditional",
      slug: "toggle-traditional",
      preset: false,
      kind: "local",
      name: { en: "Simplified / Traditional Toggle", zh: "简繁一键互转" },
      summary: {
        en: "Toggle Simplified and Traditional Chinese offline",
        zh: "离线切换选中文字的简繁字形并记住上次方向"
      },
      whenToUse: {
        en: "Runs offline OpenCC conversion and remembers the previous direction in per-script storage so tapping twice converts back.",
        zh: "调用离线 opencc 转换，并用当前脚本独占的 storage 记住方向；再点一次即可无缝切回。"
      },
      spotlightLines: [3, 4],
      source: [
        "if (hasSelection) {",
        "  const prev = storage.get(\"mode\") || \"t2s\";",
        "  const next = prev === \"s2t\" ? \"t2s\" : \"s2t\";",
        "  replaceSelection(opencc(selectedText, next));",
        "  storage.set(\"mode\", next);",
        "}"
      ].join("\n"),
      aiPrompt: "",
      aiModel: ""
    },
    {
      id: "word-count",
      slug: "word-count",
      preset: false,
      kind: "local",
      name: { en: "Word & Character Count", zh: "离线分词字数统计" },
      summary: {
        en: "Count tokens and characters offline to clipboard",
        zh: "用离线分词统计字词数并拷贝到剪贴板"
      },
      whenToUse: {
        en: "Counts CJK and Latin word tokens with Apple's offline CFStringTokenizer and copies the summary without touching your text.",
        zh: "调用系统离线分词接口统计选中文字（或光标前文字）的词数与字符数，结果写入剪贴板，不修改输入框内容。"
      },
      spotlightLines: [2, 4],
      source: [
        "const target = hasSelection ? selectedText : beforeCursor;",
        "const words = splitWords(target);",
        "const chars = Array.from(target).length;",
        "setClipboard(`${words.length} words · ${chars} chars`);"
      ].join("\n"),
      aiPrompt: "",
      aiModel: ""
    },
    {
      id: "concise-rewrite",
      slug: "concise-rewrite",
      preset: false,
      kind: "ai",
      name: { en: "Concise Rewrite", zh: "精简改写" },
      summary: {
        en: "Tighten selected text without changing tone",
        zh: "保留原语气与语言，一键精简选中文字"
      },
      whenToUse: {
        en: "Demonstrates an importable AI script declaring @model and @prompt headers for one-tap editing inside any app.",
        zh: "演示通过 @model 与 @prompt 注释头预填 AI 配置的可导入脚本，选中任意段落后轻点即可精简。"
      },
      spotlightLines: [2],
      source: [
        "if (hasSelection) {",
        "  const edited = await ai.run({ prompt: ai.prompt, input: selectedText, model: ai.model });",
        "  if (edited) replaceSelection(edited);",
        "}"
      ].join("\n"),
      aiPrompt: "Tighten the text while preserving tone and language. Return only the edited text.",
      aiModel: "openai/gpt-6-luna"
    }
  ];

  const STARTER_TEMPLATES = {
    local: {
      name: { en: "Custom Local Script", zh: "自定义本地脚本" },
      summary: { en: "Auto-space selection or insert ISO date", zh: "为选区加空格或插入 ISO 日期" },
      kind: "local",
      aiPrompt: "",
      aiModel: "",
      source: [
        "// Write a sandboxed toolbar script.",
        "if (hasSelection) {",
        "  replaceSelection(autoSpace(selectedText));",
        "} else {",
        "  insert(date.isoDate);",
        "}"
      ].join("\n")
    },
    ai: {
      name: { en: "Custom AI Script", zh: "自定义 AI 脚本" },
      summary: { en: "Run AI on selected text", zh: "对选中文字运行 AI 脚本" },
      kind: "ai",
      aiPrompt: DEFAULT_AI_POLISH_PROMPT,
      aiModel: "",
      source: [
        "// Run AI on selected text using this script's prompt and model.",
        "if (hasSelection) {",
        "  const output = await ai.run({",
        "    prompt: ai.prompt,",
        "    input: selectedText",
        "  });",
        "  if (output) {",
        "    replaceSelection(output);",
        "  }",
        "}"
      ].join("\n")
    }
  };

  const CONTEXT_VARS = [
    {
      name: "beforeCursor",
      type: "string",
      perm: "textRead",
      en: "Text before the insertion point (or selection start) provided by UITextDocumentProxy.",
      zh: "由 UITextDocumentProxy 提供的光标前（或选区起始前）文字。"
    },
    {
      name: "afterCursor",
      type: "string",
      perm: "textRead",
      en: "Text after the insertion point (or selection end) provided by UITextDocumentProxy.",
      zh: "由 UITextDocumentProxy 提供的光标后（或选区结束后）文字。"
    },
    {
      name: "selectedText",
      type: "string",
      perm: "textRead",
      en: "Currently selected text (empty string \"\" when nothing is selected).",
      zh: "当前选中的文字（未选中时为空字符串 \"\"）。"
    },
    {
      name: "hasSelection",
      type: "boolean",
      perm: "textRead",
      en: "true when selectedText.length > 0.",
      zh: "当 selectedText.length > 0 时为 true。"
    },
    {
      name: "clipboard",
      type: "string",
      perm: "clipboard",
      en: "Current plain-text string on the system pasteboard (when pasteboard access is allowed).",
      zh: "系统粘贴板当前的纯文本内容（在允许访问粘贴板时可用）。"
    },
    {
      name: "clipboardHistory",
      type: "string[]",
      perm: "clipboard",
      en: "Frozen array of recent plain-text entries from Hushtype's local keyboard clipboard history.",
      zh: "来自 Hushtype 键盘本地剪贴板历史的近期纯文本数组（只读冻结）。"
    },
    {
      name: "phrases",
      type: "string[]",
      perm: "phrases",
      en: "Frozen array of saved snippets from Hushtype's Phrases list.",
      zh: "来自 Hushtype「常用语」列表的文本数组（只读冻结）。"
    },
    {
      name: "locale",
      type: "string",
      perm: null,
      en: "Current BCP 47 locale identifier, for example \"en-US\" or \"zh-Hans\".",
      zh: "当前 BCP 47 地区标识符，例如 \"en-US\" 或 \"zh-Hans\"。"
    },
    {
      name: "timezone",
      type: "string",
      perm: null,
      en: "Current IANA time zone identifier, for example \"America/Los_Angeles\" or \"Asia/Shanghai\".",
      zh: "当前 IANA 时区标识符，例如 \"America/Los_Angeles\" 或 \"Asia/Shanghai\"。"
    },
    {
      name: "now",
      type: "string",
      perm: null,
      en: "Current ISO 8601 timestamp string in local time.",
      zh: "当前本地时间的 ISO 8601 时间戳字符串。"
    },
    {
      name: "date",
      type: "object",
      perm: null,
      en: "Frozen local-time breakdown: { iso, isoDate, time24, time12, year, month, day, hour, minute, second, weekday, timestampMs, timezone, utcOffsetMinutes, locale }.",
      zh: "本地时间只读对象：{ iso, isoDate, time24, time12, year, month, day, hour, minute, second, weekday, timestampMs, timezone, utcOffsetMinutes, locale }。",
      subfields: ["date.iso", "date.isoDate", "date.time24", "date.time12", "date.year", "date.month", "date.day", "date.hour", "date.minute", "date.second", "date.weekday", "date.timestampMs", "date.timezone", "date.utcOffsetMinutes", "date.locale"]
    },
    {
      name: "inputTraits",
      type: "object",
      perm: "textRead",
      en: "Public UITextDocumentProxy traits (aliased as fieldTraits): { keyboardType, returnKeyType, autocapitalization, autocorrection, smartQuotes, smartDashes, contentType, isSecure }.",
      zh: "输入框公开属性（别名 fieldTraits）：{ keyboardType, returnKeyType, autocapitalization, autocorrection, smartQuotes, smartDashes, contentType, isSecure }。",
      subfields: ["fieldTraits", "inputTraits.keyboardType", "inputTraits.returnKeyType", "inputTraits.autocapitalization", "inputTraits.autocorrection", "inputTraits.smartQuotes", "inputTraits.smartDashes", "inputTraits.contentType", "inputTraits.isSecure"]
    },
    {
      name: "ai.prompt",
      type: "string",
      perm: null,
      en: "The script's configured AI system prompt.",
      zh: "当前脚本配置的 AI 系统提示词。"
    },
    {
      name: "ai.model",
      type: "string | null",
      perm: null,
      en: "Configured model identifier (\"<provider>/<modelID>\"), or null when inheriting Optimization.",
      zh: "当前脚本指定的模型标识（\"<provider>/<modelID>\"），跟随「优化」设置时为 null。"
    }
  ];

  const HOST_ACTIONS = [
    {
      sig: "insert(text: string)",
      perm: "textWrite",
      en: "Inserts text at the current cursor position.",
      zh: "在当前光标位置插入文字。"
    },
    {
      sig: "replaceSelection(text: string)",
      perm: "textWrite",
      en: "Replaces the current selection with text (or inserts at cursor if nothing is selected).",
      zh: "用文字替换当前选区（未选中时在光标处插入）。"
    },
    {
      sig: "deleteBackward(count?: number)",
      perm: "textWrite",
      en: "Deletes count characters backward (default 1, clamped to 0..10,000).",
      zh: "向后删除 count 个字符（默认 1，范围限制 0..10,000）。"
    },
    {
      sig: "moveCursor(offset: number)",
      perm: "textWrite",
      en: "Moves cursor by UTF-16 offset (negative left, positive right; clamped to -10,000..10,000).",
      zh: "按 UTF-16 偏移移动光标（负向左、正向右；范围限制 -10,000..10,000）。"
    },
    {
      sig: "jumpToLineStart()",
      perm: "textWrite",
      en: "Moves the cursor to the start of the current line within beforeCursor.",
      zh: "将光标移至 beforeCursor 所在当前行的行首。"
    },
    {
      sig: "jumpToLineEnd()",
      perm: "textWrite",
      en: "Moves the cursor to the end of the current line within afterCursor.",
      zh: "将光标移至 afterCursor 所在当前行的行尾。"
    },
    {
      sig: "setClipboard(text: string)",
      perm: "clipboard",
      en: "Copies plain text to the system pasteboard without modifying document text.",
      zh: "将纯文本拷贝到系统粘贴板，不修改输入框内容。"
    }
  ];

  const OFFLINE_HELPERS = [
    {
      sig: "opencc(text: string, mode?: \"s2t\" | \"t2s\"): string",
      en: "Converts Simplified Chinese to Traditional (\"s2t\", default) or Traditional to Simplified (\"t2s\") offline. Also accepts \"tw2s\", \"hk2s\", \"hant-hans\".",
      zh: "离线简繁转换：默认 \"s2t\"（简转繁），传 \"t2s\" 为繁转简（同时兼容 \"tw2s\"、\"hk2s\"、\"hant-hans\"）。"
    },
    {
      sig: "autoSpace(text: string): string",
      en: "Inserts standard half-width spaces at Han–Latin and Han–digit boundaries (for example \"用iPhone拍3张\" -> \"用 iPhone 拍 3 张\").",
      zh: "在汉字与拉丁字母或数字边界插入标准半角空格（例如「用iPhone拍3张」→「用 iPhone 拍 3 张」）。"
    },
    {
      sig: "splitWords(text: string): string[]",
      en: "Splits mixed Chinese/English text into word tokens offline via Apple's CFStringTokenizer (input capped at 5,000 characters).",
      zh: "调用系统离线 CFStringTokenizer 将中英混排文本切分为词项数组（输入上限 5,000 字符）。"
    }
  ];

  const STORAGE_METHODS = [
    { sig: "storage.get(key: string): string | null", en: "Returns the stored string value or null if missing.", zh: "返回已存字符串，键不存在时返回 null。" },
    { sig: "storage.set(key: string, value: string)", en: "Writes a string value (enforces 64-key and 64 KB UTF-8 total quota).", zh: "写入字符串（受 64 个键与 64 KB UTF-8 总配额约束）。" },
    { sig: "storage.remove(key: string)", en: "Deletes a single key from this script's dictionary.", zh: "删除当前脚本字典中的单个键。" },
    { sig: "storage.clear()", en: "Removes all keys stored for this script.", zh: "清空当前脚本的全部键值记录。" },
    { sig: "storage.keys(): string[]", en: "Returns a sorted array of all stored keys for this script.", zh: "返回当前脚本所有键名的排序数组。" }
  ];

  const QUOTAS = [
    {
      metric: { en: "CPU watchdog timeout", zh: "CPU 看门狗超时" },
      value: "250 ms",
      detail: { en: "Per execution window (resets after each ai.run response); cancels runaway loops and recursion.", zh: "每次执行窗口独立计时（每次 ai.run 返回后重置），自动中止死循环与无限递归。" }
    },
    {
      metric: { en: "Memory cap", zh: "内存上限" },
      value: "8 MB",
      detail: { en: "8,388,608 bytes guarded across string/array/buffer allocations and iOS phys_footprint checks.", zh: "8,388,608 字节；覆盖字符串/数组/缓冲区分配门卫与 iOS 物理内存水位核对。" }
    },
    {
      metric: { en: "Source size limit", zh: "单脚本源码上限" },
      value: "64 KB",
      detail: { en: "65,536 UTF-8 bytes maximum per script.", zh: "每条脚本源码最大 65,536 UTF-8 字节。" }
    },
    {
      metric: { en: "Maximum scripts", zh: "脚本总数上限" },
      value: "100",
      detail: { en: "Total enabled and disabled scripts including the 3 built-in presets.", zh: "含 3 条内置预置在内的全部脚本数量上限。" }
    },
    {
      metric: { en: "Host actions per run", zh: "单次宿主动作上限" },
      value: "512",
      detail: { en: "Maximum queued insert / replace / delete / cursor / clipboard actions.", zh: "单次执行最多排队的插入、替换、删除、移光标与剪贴板动作数。" }
    },
    {
      metric: { en: "Total output length", zh: "单次输出字符上限" },
      value: "100,000",
      detail: { en: "Maximum cumulative UTF-16 code units emitted across actions in one run.", zh: "单次执行全部动作累计输出的 UTF-16 字符数上限。" }
    },
    {
      metric: { en: "Per-script KV storage", zh: "独立键值存储配额" },
      value: "64 keys / 64 KB",
      detail: { en: "Isolated per script ID; cleared on delete, preset reset, or Delete All Data; never exported.", zh: "按脚本 ID 严格隔离；删除脚本、重置预置或「删除所有数据」时清空，绝不随导出泄漏。" }
    },
    {
      metric: { en: "AI calls per run", zh: "单次 ai.run 次数" },
      value: "3",
      detail: { en: "Maximum await ai.run(...) requests inside a single script execution.", zh: "单次脚本运行最多发起 3 次 await ai.run(...) 请求。" }
    },
    {
      metric: { en: "Metadata limits", zh: "名称、说明与提示词上限" },
      value: "60 / 24·58 / 4,000",
      detail: { en: "Name <= 60 chars; single-line summary (no period) <= 24 Chinese or <= 58 English chars; AI prompt <= 4,000 chars.", zh: "名称 ≤ 60 字符；单行无句号说明中文 ≤ 24 字 / 英文 ≤ 58 字符；AI 提示词 ≤ 4,000 字符。" }
    }
  ];

  const STRIPPED_GLOBALS = [
    "fetch", "XMLHttpRequest", "WebSocket", "EventSource",
    "Worker", "SharedWorker", "SharedArrayBuffer", "Atomics",
    "WebAssembly", "FileReader", "File", "Blob",
    "navigator", "window", "document",
    "localStorage", "sessionStorage", "indexedDB",
    "importScripts", "require", "process",
    "eval", "Function"
  ];

  const ERROR_CODES = [
    { code: "pro_required", en: "Hushtype Pro (Trial or Unlocked) is required to run or edit scripts.", zh: "需要 Hushtype Pro（试用或已解锁）才可运行或编辑脚本。" },
    { code: "source_too_large", en: "Script source exceeds the 64 KB (65,536 bytes) UTF-8 limit.", zh: "脚本源码超过 64 KB（65,536 字节）上限。" },
    { code: "syntax_error", en: "JavaScript syntax check failed before sandbox execution.", zh: "执行前 JavaScript 语法校验未通过。" },
    { code: "timed_out", en: "Execution exceeded the 250 ms CPU watchdog window.", zh: "运行超出 250 ms CPU 看门狗时间窗口。" },
    { code: "memory_limit_exceeded", en: "Script allocation or footprint exceeded the 8 MB sandbox cap.", zh: "脚本分配或内存水位超出 8 MB 沙盒上限。" },
    { code: "forbidden_capability", en: "Script attempted to invoke blocked eval or dynamic Function constructors.", zh: "脚本尝试调用已被封堵的 eval 或动态 Function 构造器。" },
    { code: "too_many_actions", en: "Exceeded 512 queued host actions or more than 3 ai.run calls in one run.", zh: "单次运行超过 512 条宿主动作或超过 3 次 ai.run 调用。" },
    { code: "output_too_large", en: "Total emitted text exceeded 100,000 UTF-16 code units.", zh: "单次累计输出文字超出 100,000 个 UTF-16 字符。" },
    { code: "storage_quota_exceeded", en: "Per-script storage exceeded 64 keys or 64 KB UTF-8 bytes.", zh: "独立键值存储超出 64 个键或 64 KB 上限。" },
    { code: "ai_unavailable", en: "No eligible provider key, Share with Providers is off, or model unavailable.", zh: "缺少可用服务商密钥、未开启「与服务商共享」或所选模型不可用。" },
    { code: "ai_failed", en: "Upstream provider request returned an error or failed to complete.", zh: "服务商请求返回错误或未能完成。" },
    { code: "cancelled", en: "User tapped the cancel button in the candidate bar mid-flight.", zh: "用户在候选栏轻点取消按钮中止了执行。" },
    { code: "runtime_error", en: "Uncaught JavaScript exception or unsupported suspended promise.", zh: "未捕获的 JavaScript 运行时异常或悬停在不支持的 Promise 上。" }
  ];

  const HEADER_TAGS = [
    { tag: "// @name", en: "Script display name (max 60 chars). Falls back to file stem if omitted.", zh: "脚本显示名称（最多 60 字符）；省略时回退为文件名。" },
    { tag: "// @summary", en: "One-line summary without trailing period (<= 24 Chinese / <= 58 English chars). Alias: @description.", zh: "单行无句号说明（中文 ≤ 24 字 / 英文 ≤ 58 字符），别名 @description。" },
    { tag: "// @kind", en: "Script badge type: local or ai (auto-upgraded to ai if ai.run, @prompt, or @model is present).", zh: "脚本类型：local 或 ai（源码含 ai.run 或声明了 @prompt/@model 时自动识别为 ai）。" },
    { tag: "// @prompt", en: "Prefills the AI system prompt. Repeat @prompt on consecutive lines for multi-line prompts.", zh: "预填 AI 系统提示词；可连续多行书写 @prompt 组成多行提示词。" },
    { tag: "// @model", en: "Optional model override using \"<provider>/<modelID>\" (e.g. openai/gpt-6-luna) or a measured model ID.", zh: "可选模型覆盖，格式为 \"<provider>/<modelID>\"（如 openai/gpt-6-luna）或实测模型 ID。" }
  ];

  const UI = {
    zh: {
      pageTitle: "Hushtype 工具栏脚本指南",
      skipToContent: "跳到正文",
      brandSub: "工具栏脚本指南",
      searchPlaceholder: "搜索变量、函数、配方、配额或错误码…",
      searchShort: "搜索",
      themeLight: "浅色",
      themeDark: "深色",
      menuLabel: "导航目录",
      closeLabel: "关闭",
      plane1Label: "上手与配方",
      plane1Tag: "主线",
      plane2Label: "API 与沙盒账册",
      plane2Tag: "参考",
      lastPlace: "上次",
      nav: {
        quickstart: "3 分钟上手与前提",
        presets: "内置教学预置（3 条）",
        recipes: "复制即用配方（5 条）",
        inspector: "导入头部与权限检查器",
        apiContext: "只读上下文变量（14 项）",
        apiActions: "宿主动作与离线工具",
        apiStorageAi: "独立存储与 ai.run",
        sandbox: "沙盒安全、配额与错误码",
        importSync: "导入格式、备份与 iCloud"
      },
      heroTitle: "工具栏脚本指南",
      heroLead: "在 iOS 打字键盘工具栏中直接运行沙盒化文本与 AI 自动化脚本。从预置与即用配方直接拷贝或导出导入 iPhone，需要查细节时随时检索下方完整 API 与沙盒账册。",
      heroActionRecipes: "查看预置与配方",
      heroActionInspector: "权限检查器",
      heroSpecs: ["250 ms CPU 上限", "8 MB 内存上限", "零联网与零密钥暴露", "候选栏单步撤销"],
      stepsHeading: "3 步开始使用",
      steps: [
        {
          num: "01",
          title: "确认 Pro 与系统权限",
          body: "全部脚本需 Hushtype Pro（含试用）及「设置 › App › Hushtype › 键盘」开启「允许完全访问」；AI 脚本另需配置密钥并开启「与服务商共享」。"
        },
        {
          num: "02",
          title: "拷贝代码或下载脚本文件",
          body: "每条预置与配方均支持一键拷贝（主 App 轻点「粘贴导入」）或下载 .js / .hushtypescript 文件（「导入文件」载入）。"
        },
        {
          num: "03",
          title: "审核权限后键盘直跑",
          body: "导入前自动静态扫描权限并预览只读源码；出错或超时零脏写，成功写入后候选栏提供单步「撤销」。"
        }
      ],
      presetsHeading: "3 条内置教学预置",
      presetsSub: "随 Hushtype 内置，支持编辑、启停与随时重置回默认，不可删除；关键语句已柔和标亮。",
      recipesHeading: "复制即用实用配方",
      recipesSub: "均附完整 // @name 注释头与合规 .hushtypescript 封装，支持在 iPhone Safari 直接导出导入。",
      filterAll: "全部",
      filterLocal: "仅 Local",
      filterAi: "仅 AI",
      presetBadge: "预置",
      copyBtn: "拷贝",
      copiedBtn: "已拷贝",
      dlJsBtn: ".js",
      dlPkgBtn: ".hushtypescript",
      inspectBtn: "送入检查器",
      expandDetails: "展开说明与 JSON 预览",
      expandFullSource: (n) => `展开完整 ${n} 行源码与 JSON`,
      fullSourceLabel: (n) => `完整预置源码（共 ${n} 行，拷贝与导出均使用此完整源码）`,
      collapseDetails: "收起详情",
      defaultPromptLabel: "默认 AI 文本整理提示词（独立于听写优化，可编辑）",
      pkgPreviewLabel: ".hushtypescript 导出包预览",
      whenToUseLabel: "适用场景",
      noPermsShort: "纯计算 · 无宿主权限",
      inspectorHeading: "导入头部与权限检查器",
      inspectorSub: "按 Hushtype 实际静态词法扫描规则实时预览「确认导入脚本」会显示的权限，并同步生成可导入的 .js 注释头与 .hushtypescript 文件。",
      inspLoadLabel: "载入示例或模板",
      inspBlankLocal: "空白 Local 模板",
      inspBlankAi: "空白 AI 模板",
      inspName: "脚本名称（≤ 60 字符）",
      inspSummary: "单行说明（无句号，中文 ≤ 24 字 / 英文 ≤ 58 字符）",
      inspKind: "脚本类型",
      inspModel: "可选模型覆盖（如 openai/gpt-6-luna，留空跟随「优化」）",
      inspPrompt: "AI 系统提示词（≤ 4,000 字符）",
      inspSource: "JavaScript 源码（支持顶层 async / await）",
      inspQuickTokens: "快速插入常用 API：",
      inspPermsTitle: "静态检测到的声明权限",
      inspNoPerms: "纯计算 —— 未访问任何宿主权限",
      inspForbiddenTitle: "检测到沙盒禁用全局量",
      inspForbiddenRecovery: "在 Hushtype 沙盒中这些接口已被剥离或封堵；请改用受控的 await ai.run(...) 或独立 storage 接口。",
      inspNormNote: "规范化预览：",
      inspTabJs: "@header .js",
      inspTabPkg: ".hushtypescript JSON",
      inspModelNote: "提示：.hushtypescript 的 aiModel 字段在输入「服务商/模型 ID」（如 openai/gpt-6-luna）时编码为 { provider, id } 对象；留空时省略以跟随「优化」默认模型。",
      refPlaneHeading: "完整 API 与沙盒规格账册",
      refPlaneSub: "面向自行编写或改造脚本时的精确查阅区；所有数值与接口均与 Hushtype 源码一一核对。",
      apiContextHeading: "只读上下文变量",
      apiContextSub: "脚本支持顶层 async / await 语法；以下全局变量全部为只读（数组与对象均已冻结）。",
      colVar: "变量",
      colType: "类型",
      colPerm: "触发权限",
      colDesc: "说明",
      permNone: "无额外权限",
      apiActionsHeading: "宿主动作与离线文本工具",
      apiActionsNote: "原子提交保证：所有宿主修改按调用顺序排队，仅在脚本无错误结束时一次性提交；异常、超时或取消时宿主输入框保持原样。修改文字的动作会在键盘候选栏记录单步「撤销」胶囊。",
      actionsSubHeading: "宿主文字与剪贴板动作（7 项）",
      helpersSubHeading: "内置离线文本工具（3 项）",
      apiStorageAiHeading: "独立键值存储与受控 AI 调用",
      storageSubHeading: "单脚本隔离键值存储（storage）",
      storageNote: "按脚本 ID 严格隔离，脚本间绝不共享；删除脚本、重置预置或执行「删除所有数据」时清空，绝不随 .hushtypescript 导出。",
      aiSubHeading: "受控 AI 生成（await ai.run）",
      aiBullets: [
        "支持三种传参：对象 ai.run({ prompt, input, model })、字符串简写 ai.run(text)（自动套用脚本 ai.prompt）或无参调用（默认传入 selectedText）。",
        "AI 请求直接在键盘扩展内经由用户钥匙串密钥发出，无需跳转主 App，API 密钥绝不暴露给 JavaScript。",
        "无选区启动 AI 脚本时，键盘仅提示一行「先选中文字再运行 AI 脚本」，不发起网络请求。",
        "请求进行中候选栏显示「正在运行 <脚本名>」与 ✕ 取消按钮，可随时中止；单次运行最多调用 3 次 ai.run。"
      ],
      sandboxHeading: "沙盒安全模型、配额与错误码",
      sandboxPillars: [
        { title: "独立 JavaScriptCore 隔离", body: "每次执行创建全新 JSVirtualMachine 与 JSContext，彻底剥离网络、文件系统、多线程与动态代码生成。" },
        { title: "零 API 密钥暴露", body: "服务商密钥仅存于设备钥匙串（绝不同步 iCloud），脚本只能通过受控桥接 await ai.run(...) 请求文本生成。" },
        { title: "确定性看门狗与内存门卫", body: "词法看门狗插桩拦截死循环与无限递归，叠加构造函数配额门卫与 iOS 物理内存水位核对。" },
        { title: "单步撤销与安全失败", body: "所有文本变更原子提交并生成候选栏单步「撤销」；抛错、超时或取消时零半截脏写。" }
      ],
      quotasSubHeading: "运行时与存储精确配额",
      colMetric: "限制项",
      colLimit: "上限值",
      colDetail: "说明",
      strippedSubHeading: "沙盒已剥离与封堵的全局量",
      permMapSubHeading: "静态权限词法映射表",
      colPermName: "声明权限",
      colPermTokens: "触发标识符",
      errorsSubHeading: "执行错误码参考（13 项）",
      errorsToggleShow: "展开全部 13 项错误码",
      errorsToggleHide: "收起错误码表",
      importSyncHeading: "导入格式、备份 1.6 与 iCloud 同步",
      headersSubHeading: "纯 .js 顶部注释头（扫描前 24 行）",
      bundleSubHeading: ".hushtypescript JSON 分享包格式",
      bundleNote: "从 Hushtype 导出的 .hushtypescript 为纯 JSON 文件，包含 name、summary、kind、source、aiPrompt 及可选 aiModel（绝不含 API 密钥或 storage 键值数据）。",
      syncCards: [
        {
          title: "备份文件（格式 1.6）",
          body: "「工具栏脚本」归入 .hushtypebackup 的「脚本」分类（格式版本 1.6），同时完全向后兼容 1.0–1.5 旧版备份文件。"
        },
        {
          title: "iCloud 同步（私有库 hushtype-sync）",
          body: "开启 iCloud 同步的设备会将自定义脚本与改过的预置状态以加密 ToolbarScript 记录存入你的私有 CloudKit 区域，按单条 modifiedAt 最后写入优先解决冲突并支持墓碑删除。"
        }
      ],
      searchDialogTitle: "检索脚本指南",
      searchInputPlaceholder: "输入中文或英文关键词，如 ai.run、autoSpace、250 ms、光标、timed_out…",
      searchQuickLabel: "热门直达",
      searchEmpty: "没有找到匹配项，试试搜索变量名（如 beforeCursor）、函数名或错误码。",
      searchHintKeys: "↑↓ 切换 · Enter 跳转 · Esc 关闭",
      searchCount: (n) => `找到 ${n} 项匹配`,
      toastCopied: "已拷贝到剪贴板",
      toastDownloaded: (f) => `已开始下载 ${f}`,
      toastLoadedInspector: (n) => `已载入「${n}」至检查器`,
      footerSupport: "Hushtype 支持",
      footerPrivacy: "隐私政策",
      footerRime: "开源与 Rime 改动说明",
      footerMeta: "Hushtype for iPhone · 工具栏脚本双语指南"
    },
    en: {
      pageTitle: "Hushtype Toolbar Scripts Guide",
      skipToContent: "Skip to content",
      brandSub: "Toolbar Scripts Guide",
      searchPlaceholder: "Search variables, actions, recipes, quotas, errors…",
      searchShort: "Search",
      themeLight: "Light",
      themeDark: "Dark",
      menuLabel: "Navigation",
      closeLabel: "Close",
      plane1Label: "Quickstart & Recipes",
      plane1Tag: "Guide",
      plane2Label: "API & Sandbox Ledger",
      plane2Tag: "Reference",
      lastPlace: "Last",
      nav: {
        quickstart: "3-Step Quickstart",
        presets: "Built-in Presets (3)",
        recipes: "Copy-Ready Recipes (5)",
        inspector: "Header & Permission Inspector",
        apiContext: "Context Variables (14)",
        apiActions: "Host Actions & Helpers",
        apiStorageAi: "Storage & ai.run",
        sandbox: "Sandbox, Quotas & Errors",
        importSync: "Import, Backup & iCloud"
      },
      heroTitle: "Toolbar Scripts Guide",
      heroLead: "Run sandboxed JavaScript text and AI automations directly from Hushtype's typing keyboard toolbar. Start with presets and copy-ready recipes below, or jump straight into the full API and sandbox ledger.",
      heroActionRecipes: "Browse Presets & Recipes",
      heroActionInspector: "Permission Inspector",
      heroSpecs: ["250 ms CPU cap", "8 MB memory cap", "Zero network & key isolation", "Single-step Undo"],
      stepsHeading: "Start in 3 Steps",
      steps: [
        {
          num: "01",
          title: "Enable Pro & Full Access",
          body: "Requires Hushtype Pro (Trial or Unlocked; non-Pro previews presets read-only) and Allow Full Access in Settings › Apps › Hushtype › Keyboards. AI scripts also need a provider key and Share with Providers."
        },
        {
          num: "02",
          title: "Copy or Download a Script",
          body: "Use one-tap Copy for Paste Import in Hushtype, or download .js / .hushtypescript files directly for Import File on iPhone."
        },
        {
          num: "03",
          title: "Review Permissions & Run",
          body: "Review Script Import scans static permissions and source before saving. Failures leave host text untouched; edits record a single-step Undo pill."
        }
      ],
      presetsHeading: "3 Built-in Teaching Presets",
      presetsSub: "Shipped with Hushtype; editable, toggleable, and resettable to default at any time (cannot be deleted). Operative lines are softly highlighted.",
      recipesHeading: "Copy-Ready Recipes",
      recipesSub: "Pre-annotated with // @name headers and valid .hushtypescript JSON export for direct iPhone Safari import.",
      filterAll: "All",
      filterLocal: "Local",
      filterAi: "AI",
      presetBadge: "Preset",
      copyBtn: "Copy",
      copiedBtn: "Copied",
      dlJsBtn: ".js",
      dlPkgBtn: ".hushtypescript",
      inspectBtn: "Inspect",
      expandDetails: "Details & JSON preview",
      expandFullSource: (n) => `Full ${n}-line source & JSON`,
      fullSourceLabel: (n) => `Complete Preset Source (${n} lines — used verbatim by Copy & export)`,
      collapseDetails: "Hide details",
      defaultPromptLabel: "Default AI Polish System Prompt (dedicated to text polishing, editable)",
      pkgPreviewLabel: ".hushtypescript Bundle Preview",
      whenToUseLabel: "When to use",
      noPermsShort: "Pure computation · no host permissions",
      inspectorHeading: "Import Header & Permission Inspector",
      inspectorSub: "Matches Hushtype's static lexer to preview the exact permissions Review Script Import will show, while generating ready-to-import .js headers and .hushtypescript bundles.",
      inspLoadLabel: "Load a preset, recipe or blank template",
      inspBlankLocal: "Blank Local Template",
      inspBlankAi: "Blank AI Template",
      inspName: "Script Name (<= 60 chars)",
      inspSummary: "One-line Summary (no period; <= 24 CJK or <= 58 English chars)",
      inspKind: "Script Kind",
      inspModel: "Optional Model Override (e.g. openai/gpt-6-luna; empty inherits Optimization)",
      inspPrompt: "AI System Prompt (<= 4,000 chars)",
      inspSource: "JavaScript Source (top-level async / await supported)",
      inspQuickTokens: "Insert common API snippet:",
      inspPermsTitle: "Statically Detected Permissions",
      inspNoPerms: "Pure computation — no host permissions used",
      inspForbiddenTitle: "Blocked Sandbox Globals Detected",
      inspForbiddenRecovery: "These globals are stripped or blocked inside Hushtype's sandbox. Use controlled await ai.run(...) or per-script storage instead.",
      inspNormNote: "Normalized preview:",
      inspTabJs: "@header .js",
      inspTabPkg: ".hushtypescript JSON",
      inspModelNote: "Note: In .hushtypescript JSON, a \"<provider>/<modelID>\" value encodes as { provider, id }; leave empty to omit aiModel and inherit Optimization.",
      refPlaneHeading: "Complete API & Sandbox Reference Ledger",
      refPlaneSub: "Exact signatures, quotas, and runtime guarantees verified directly against Hushtype's ScriptRuntime implementation.",
      apiContextHeading: "Read-Only Context Variables",
      apiContextSub: "Scripts support top-level async/await. All context globals below are read-only (arrays and objects are frozen).",
      colVar: "Variable",
      colType: "Type",
      colPerm: "Permission",
      colDesc: "Description",
      permNone: "None",
      apiActionsHeading: "Host Actions & Offline Helpers",
      apiActionsNote: "Atomic commit guarantee: Host mutations are queued in order and applied only if the script finishes without error. Exceptions, timeouts, or cancellation leave the host field untouched; text mutations record a single-step Undo pill in the candidate bar.",
      actionsSubHeading: "Host Text & Clipboard Actions (7)",
      helpersSubHeading: "Built-in Offline Text Helpers (3)",
      apiStorageAiHeading: "Per-Script Storage & Controlled AI",
      storageSubHeading: "Isolated Key-Value Storage (storage)",
      storageNote: "Strictly isolated per script ID and never shared across scripts. Cleared when the script is deleted, a preset is reset, or Delete All Data runs; never exported in .hushtypescript.",
      aiSubHeading: "Controlled AI Execution (await ai.run)",
      aiBullets: [
        "Accepts an options object ai.run({ prompt, input, model }), string shorthand ai.run(text) (uses script ai.prompt), or no arguments (defaults to selectedText).",
        "Runs directly inside the keyboard extension via your Keychain API key without switching apps; keys are never exposed to JavaScript.",
        "Starting an AI script without selected text displays a 1-line notice (\"Select text first to run this AI script\") without making a network call.",
        "While running, the candidate bar shows \"Running <Script Name>\" with an immediate cancel button; capped at 3 ai.run calls per execution."
      ],
      sandboxHeading: "Sandbox Security, Quotas & Error Codes",
      sandboxPillars: [
        { title: "Isolated JavaScriptCore VM", body: "Each execution runs in a fresh JSVirtualMachine and JSContext with network, filesystem, workers, and dynamic code stripped." },
        { title: "Zero Key Exposure", body: "Provider API keys live solely in this device's Keychain (never synced to iCloud). Scripts only reach models through await ai.run(...)." },
        { title: "CPU Watchdog & Memory Guard", body: "Lexical instrumentation aborts runaway loops and recursion alongside allocation guards and iOS physical footprint checks." },
        { title: "Single-Step Undo & Safe Failure", body: "Host edits commit atomically with a candidate-bar Undo pill; errors, timeouts, or cancellation cause zero partial writes." }
      ],
      quotasSubHeading: "Runtime & Storage Limits",
      colMetric: "Limit",
      colLimit: "Cap",
      colDetail: "Behavior",
      strippedSubHeading: "Stripped & Blocked Sandbox Globals",
      permMapSubHeading: "Static Permission Mapping",
      colPermName: "Declared Permission",
      colPermTokens: "Triggering Identifiers",
      errorsSubHeading: "Execution Error Codes (13)",
      errorsToggleShow: "Show all 13 error codes",
      errorsToggleHide: "Hide error codes",
      importSyncHeading: "Import Format, Backup 1.6 & iCloud Sync",
      headersSubHeading: "Plain .js Leading Comment Tags (first 24 lines)",
      bundleSubHeading: ".hushtypescript JSON Share Format",
      bundleNote: "Exporting a script shares a plain JSON .hushtypescript bundle containing name, summary, kind, source, aiPrompt, and optional aiModel (never API keys or storage values).",
      syncCards: [
        {
          title: "Backup Files (Format 1.6)",
          body: "Toolbar Scripts are exported under the Scripts category in .hushtypebackup files (format version 1.6) while staying backward-compatible with 1.0–1.5 backups."
        },
        {
          title: "iCloud Sync (Private Zone hushtype-sync)",
          body: "Enabled devices sync custom scripts and edited preset states as encrypted ToolbarScript records in your private CloudKit zone with per-script modifiedAt last-writer-wins conflict resolution and tombstone deletion."
        }
      ],
      searchDialogTitle: "Search Scripts Guide",
      searchInputPlaceholder: "Search in English or Chinese: ai.run, autoSpace, 250 ms, 光标, timed_out…",
      searchQuickLabel: "Quick jumps",
      searchEmpty: "No matches found. Try a variable name (beforeCursor), helper, quota, or error code.",
      searchHintKeys: "↑↓ Navigate · Enter Jump · Esc Close",
      searchCount: (n) => `${n} match${n === 1 ? "" : "es"}`,
      toastCopied: "Copied to clipboard",
      toastDownloaded: (f) => `Downloading ${f}`,
      toastLoadedInspector: (n) => `Loaded "${n}" into Inspector`,
      footerSupport: "Hushtype Support",
      footerPrivacy: "Privacy Policy",
      footerRime: "Open Source & Rime Modifications",
      footerMeta: "Hushtype for iPhone · Bilingual Toolbar Scripts Guide"
    }
  };

  return {
    DEFAULT_AI_POLISH_PROMPT,
    PERMISSION_META,
    PRESETS,
    RECIPES,
    STARTER_TEMPLATES,
    CONTEXT_VARS,
    HOST_ACTIONS,
    OFFLINE_HELPERS,
    STORAGE_METHODS,
    QUOTAS,
    STRIPPED_GLOBALS,
    ERROR_CODES,
    HEADER_TAGS,
    UI
  };
})();
