# 數學式編輯器 math-editor

mathedu.tw @math.epi 提供。可嵌進任何網頁的數學式輸入元件：符號面板、視覺輸入（MathLive）、LaTeX 文字輸入、公式預覽（MathJax）、可自訂快速鍵。

## 使用規則
- 可以內嵌到任何網頁程式使用，**必須標示來源「mathedu.tw @math.epi 提供」**（編輯器頁尾固定顯示，請勿移除）。
- 不得營利或商業使用，不得複製後當作自己的作品。
- 程式碼裡標有 `© math.epi` 的註解請保留。
- 第三方：MathLive（MIT）、MathJax（Apache-2.0）、Compute Engine（MIT，驗算功能），都在執行時從 CDN 載入，授權聲明見各專案。

## 使用手冊
完整的操作說明與串接方式見[線上使用手冊](https://math-epi.github.io/math-editor/manual.html)（原始檔是 [`manual.html`](manual.html)）：開啟與插入、各種數學式的打法、我的面板、快速鍵、全域設定與對外方法。

## 最快的用法
看 [`demo.html`](demo.html)：設好 MathJax、載入 `math-editor.js`、輸入欄加 `class="mm-target"`，點欄位按 Alt+M 就會開。

## 網頁的 MathJax 要定義的巨集
編輯器會輸出兩個自訂指令，顯示公式的網頁要在 `tex.macros` 定義，否則會顯示錯誤：
- `\vv{AB}`：向量（半箭頭）
- `\npar`：不平行，斜的 // 加一撇反斜線（v1.5.0 起）

MathJax 4＋STIX2 字型（和 `demo.html` 相同）：
```js
vv:['\\overset{\\mmlToken{mo}[stretchy="true"]{⇀}}{#1}',1],
npar:'\\mathrel{\\mkern.5mu/\\mkern-7.68mu\\raise.052em{\\mmlToken{mi}[mathvariant="normal" mathsize="80%"]{⟍}}\\mkern-7.68mu/\\mkern.5mu}'
```
MathJax 3 預設字型的 `\npar`：
```js
npar:'\\mathrel{\\mkern.5mu/\\mkern-7.9mu\\raise.05em{\\mmlToken{mi}[mathvariant="-tex-variant" mathsize="80%"]{\u2572}}\\mkern-7.9mu/\\mkern.5mu}'
```

## 載入方式
- 用網址載入（建議，主版號內自動更新）：
  `https://cdn.jsdelivr.net/gh/math-epi/math-editor@1/math-editor.js`
- 鎖定某一版：把 `@1` 改成 `@1.0.0`。
- 也可以下載 `math-editor.js` 內嵌到自己的程式；有新版時編輯器頁尾會出現「有新版 vX.Y」。

## 設定（選用）
在載入 `math-editor.js` **之前**設 `window.MathEditorConfig`，沒設的都用預設：

| 項目 | 預設 | 說明 |
|---|---|---|
| `fieldClass` | `mm-target` | 哪些輸入欄（textarea 或文字 input）可以接收公式 |
| `launcher` | `true` | 設 `false` 不顯示右下角啟動鈕，改由外層呼叫 `MathEditor.open()` |
| `onToggle` | （無） | 函式 `開啟與否=>{}`，面板開啟或關閉時通知外層 |
| `delimiters` | `'dollar'` | 插入時用的符號：`'dollar'` 輸出 `$…$`／`$$…$$`；`'paren'` 輸出 `\(…\)`／`\[…\]`。點到公式修改時，兩種寫法都認得 |
| `onInsert` | （無） | 函式 `(欄位, 公式, {wrap, edited})=>{}`，公式寫進輸入欄後通知外層（`wrap` 是實際用的符號，`edited` 表示取代了原本的公式） |
| `isField` | （無） | 函式 `el=>布林`，有設定時取代 `fieldClass` 的判斷 |
| `store` | `exam-mm-` | 存在瀏覽器的設定名稱前綴（主題、面板、快速鍵等） |
| `gkeyKey` | `exam-gkeys` | 「開啟編輯器」快速鍵存放的名稱 |
| `recentKey` | `handout-mm-recent` | 最近用過的符號 |
| `mathLiveUrl`／`fontsUrl`／`computeEngineUrl` | jsDelivr 上的版本 | 外部函式庫網址 |
| `calc` | `false` | 驗算功能開關 |
| `versionUrl` | 本 repo 的 `version.json` | 版本檢查網址；設成空字串就不檢查 |
| `onUpdate(info)` | 無 | 發現新版時通知外層 |
| `footerText`／`onFooterClick` | 來源文字 | 頁尾文字（必須含 math.epi，否則退回預設）與點擊動作 |
| `manualUrl` | 線上使用手冊的網址 | 標題列「使用教學」在新分頁打開的網址；設成空字串就不顯示 |
| `fracRaise` | `.3` | 次方裡的分數往上移多少（em）；`0` 是不往上移。老師在「設定」選「小」時不往上移 |
| `imeHint` | `true` | 在編輯區用中文輸入法打字時，提醒切換成英文；`false` 就不提醒。「中文文字」和 `\text{…}` 裡不提醒。載入後也可以改 `MathEditor.config.imeHint` |
| `color` | `false` | `true` 才顯示「顏色」按鈕。打開前請先看下面的「顏色、粗體、框線、底線」。載入後也可以改 `MathEditor.config.color`，下次打開編輯器時生效 |
| `typeset(el)` | 用 MathJax | 排版某個元素內的數學式 |
| `place()` | 無 | 編輯器開關時通知外層調整版面 |
| `onFieldChange(el)` | 無 | 按開啟快速鍵時多打進輸入欄的字元被清掉後通知外層（插入公式請用 `onInsert`） |
| `onMathReady()` | 無 | MathJax 準備好時通知外層 |
| `hotkeys` | 空 | 額外快速鍵 `{代號:{def:'alt\|KeyB',name:'名稱',run(e,ctx)}}` |
| `hostName`／`docWord`／`fieldWord`／`where` | 網頁、輸入欄… | 提示文字裡的用語 |

## 顏色、粗體、框線、底線（v1.9.0 起）
- 顏色一律寫成 `\textcolor{#C00000}{…}`（# 加六碼），可以只包一部分。視覺輸入框、MathJax、KaTeX 都認得。
- 網頁自己替式子加格式時，請用 `\textcolor{#RRGGBB}{…}`、`\boldsymbol{…}`、`\boxed{…}`、`\underline{…}`，可以互相包。不管 `color` 有沒有打開，編輯器打開、修改、插入後都會保留。打開 `\textcolor[HTML]{C00000}{…}`、`\bm{…}` 時，會換成上面的寫法。
- **自己產生 LaTeX 或 PDF 的網頁**：LaTeX 不認得 `#C00000`，編譯會出錯。產生前要把 `\textcolor{#C00000}` 換成 `\mathcolor[HTML]{C00000}`（需要 `xcolor`）。數學式裡不要用 `\textcolor[HTML]`，等號、加號旁邊的空隙會不見。換寫法做好後再把 `color` 打開。

## 對外介面
`window.MathEditor`：`version`、`open(輸入欄)`、`openFresh(輸入欄)`（先清空草稿，再開啟並載入游標所在公式）、`close()`、`isOpen()`、`setMathReady()`（外層自己負責排版數學式、不載入 MathJax 時，告訴編輯器可以顯示符號圖了）、`config`。

其他方法（外層需要更深整合時才用）：

| 方法 | 說明 |
|---|---|
| `init()` | 提早初始化（網頁載入完成後會自動做一次） |
| `editRange(輸入欄, 起, 迄, 訊息)` | 開啟並把輸入欄裡 `[起,迄)` 這一段帶進編輯器修改，插入時取代那一段（不加符號） |
| `hasImeTip` | 屬性（v1.8.2 起）：編輯器自己會提醒中文輸入法時是 `true`，`imeHint` 關掉時是 `false`。網頁本來就有同樣提醒的，看到 `true` 就不用再管 `#mmVis`、`#mmDraft` 這兩格 |
| `isReady()` | 數學排版（MathJax 或外層呼叫 `setMathReady`）是否已準備好 |
| `lastField()`／`setLastField(欄位)` | 取得／指定下一次插入的輸入欄 |
| `isField(元素)` | 這個元素是不是編輯器管的輸入欄 |
| `inMath(文字, 位置)` | 位置是否在 `$…$`、`$$…$$`、`\(…\)`、`\[…\]` 裡 |
| `preload()` | 提早載入視覺輸入（MathLive） |
| `hotkeyLabel(id)`／`bindHotkey(元素, id, fn)` | 取得快速鍵顯示文字；登記會顯示快速鍵的元素（鍵改了會再呼叫 `fn(文字, 元素)`） |
| `mountHotkeys(容器)` | 在容器裡畫出「快速鍵」設定列；回傳 `{cancel, redraw}` |

## 面板開在哪裡
- 打開時會避開正在輸入的欄位：旁邊放得下就放旁邊；放不下就把頁面往上推，接在欄位下面。整頁不夠捲時會暫時加大 `body` 的 `padding-bottom`，關閉後還原。
- 使用者拖過、拉過的位置與大小會記在瀏覽器裡，會蓋住欄位時才重新找位置。
- 網頁底部有固定列時，把高度寫進 `:root` 的 CSS 變數 `--stagebar`（例如 `48px`），面板會讓開；置頂的固定列會自動偵測。
- 欄位在自己有捲軸的視窗裡時，請在最下面留一些可以捲的空白，靠底的欄位才推得上來。

## 更新與版本
- `version.json` 記錄最新版號；發新版時同步更新它並打 git tag（如 `v1.0.1`）。
- 同主版號（1.x.x）向下相容；大改動才開 2.0.0。
