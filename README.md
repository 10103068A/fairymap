# 🎮 遊戲地圖導航系統 (FairyMap)

童話世界地圖的最短路線導航。選擇/輸入起點與終點，用 BFS 演算法算出最短路線，並可點路線上的地點看地圖圖片。

線上版：https://10103068a.github.io/fairymap/

## 檔案結構

| 檔案 | 用途 |
|---|---|
| `index.html` | 網頁版面 |
| `script.js` | 演算法（BFS 最短路徑）＋互動邏輯（自訂下拉選單、顯示圖片） |
| `mapData.js` | 地圖資料（單一資料來源）：`nodes`（節點資訊）＋ `connections`（連線關係） |
| `images/` | 地圖圖片 |

## 🖼️ 新增地圖圖片（重要規則）

把圖片放進 `images/` 資料夾，檔名規則：

- **檔名 = 地圖名稱**，例如 `images/吉恩村.jpg`
- **副檔名一律小寫 `.jpg`** ⚠️

> GitHub Pages **區分大小寫**，`.JPG` 和 `.jpg` 視為不同檔案。
> 統一用小寫 `.jpg` 才不會出現「圖片 404 / 顯示尚無圖片」。

程式會自動依「`images/地圖名.jpg`」這個慣例抓圖，**不用改任何程式碼**。
若某張圖想用不同路徑，可在 `mapData.js` 的 `nodes` 裡填 `image` 欄位覆蓋，例如：

```js
'吉恩村': { image: 'images/特別版.jpg' }
```

## 🚀 更新線上網站

改完任何檔案後：

```powershell
git add -A
git commit -m "說明這次改了什麼"
git push
```

約 1 分鐘後線上自動更新。**測試時請開無痕視窗或按 Ctrl+F5**，避免瀏覽器快取舊版。

## 🧩 未來擴充點

- **改用戴克斯特拉 (Dijkstra) 演算法**：`mapData.js` 的 `connections` 邊可從字串升級為 `{ to, weight }` 加上權重，`script.js` 的 `getNeighbors()` 會自動正規化，BFS／資料都不必改。
- **地圖資料來源**：`mapData.js` 由 Google 試算表整理而來，節點順序與連線順序一致。
