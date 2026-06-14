// 1. 資料存取層：把 mapData 正規化，讓演算法不必在意邊是字串還是物件
//    （地圖關係資料定義在 mapData.js）

// 取得某地圖的所有鄰居，統一回傳 [{ to, weight }, ...]
// 邊可以是字串 '北綠野'（權重預設 1），或物件 { to: '北綠野', weight: 5 }
function getNeighbors(node) {
    const edges = (mapData.connections && mapData.connections[node]) || [];
    return edges.map(edge =>
        typeof edge === 'string'
            ? { to: edge, weight: 1 }
            : { to: edge.to, weight: edge.weight != null ? edge.weight : 1 }
    );
}

// 取得所有地圖名稱（含只出現在鄰居或只定義在 nodes 的節點）
function getAllMapNames() {
    const names = new Set(Object.keys(mapData.nodes || {}));
    for (const node of Object.keys(mapData.connections || {})) {
        names.add(node);
        for (const { to } of getNeighbors(node)) names.add(to);
    }
    return Array.from(names);
}

// 取得某地圖的節點資訊（未來放圖片路徑等）
function getNodeInfo(node) {
    return (mapData.nodes && mapData.nodes[node]) || {};
}

// 取得某地圖的圖片路徑：優先用 nodes.image，否則用命名慣例 images/<地圖名>.JPG
function getMapImage(node) {
    const info = getNodeInfo(node);
    return info.image || `images/${node}.JPG`;
}

// 2. BFS 演算法核心函數（未加權；之後要最短「距離」可改用 Dijkstra）
function findShortestPath(start, end) {
    // 如果起點跟終點一樣，直接返回
    if (start === end) return [start];

    let queue = [start];          // 建立佇列，將起點放入
    let visited = new Set();      // 記錄去過的地方，避免無限循環
    visited.add(start);

    let parentMap = {};           // 用來記錄「誰是誰的上游」，例如 {'B': 'A'} 代表 B 是從 A 來的

    while (queue.length > 0) {
        let current = queue.shift(); // 取出佇列的第一個節點

        // 如果找到了終點，開始回溯路徑
        if (current === end) {
            return reconstructPath(parentMap, start, end);
        }

        // 檢查當前節點可以去哪些鄰近地圖
        for (let { to: neighbor } of getNeighbors(current)) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                parentMap[neighbor] = current; // 記錄 neighbor 是從 current 走過來的
                queue.push(neighbor);          // 將鄰居加入佇列，留待後面探索
            }
        }
    }

    return null; // 如果走不到，回傳 null
}

// 3. 輔助函式：透過 parentMap 回溯出完整路徑
function reconstructPath(parentMap, start, end) {
    let path = [];
    let current = end;

    while (current !== undefined) {
        path.push(current);
        current = parentMap[current]; // 往回找上一個節點
    }

    return path.reverse(); // 因為是從終點往回找，所以要反轉陣列才是正確順序
}

// 4. 網頁按鈕觸發的函式
function startNavigation() {
    // 取得畫面上選擇的起點與終點
    const startNode = document.getElementById('start').value;
    const endNode = document.getElementById('end').value;
    const resultDiv = document.getElementById('result');

    // 執行 BFS 搜尋
    const path = findShortestPath(startNode, endNode);

    // 顯示結果到畫面上
    resultDiv.style.display = 'block';
    if (path) {
        // 把每個地點變成可點擊的元素，點了就在右側顯示對應圖片
        const nodesHtml = path
            .map(name => `<span class="map-node" onclick="showMapImage('${name}', this)">${name}</span>`)
            .join('<span class="arrow">➔</span>');
        resultDiv.innerHTML = `📍 最佳導航路線（點地點看圖片）：<br>${nodesHtml}`;
    } else {
        resultDiv.innerHTML = `❌ 抱歉，從 地圖 ${startNode} 無法到達 地圖 ${endNode}。`;
    }
}

// 5. 在右側面板顯示指定地圖的圖片
function showMapImage(node, clickedEl) {
    // 高亮目前選到的地點
    document.querySelectorAll('.map-node.active').forEach(el => el.classList.remove('active'));
    if (clickedEl) clickedEl.classList.add('active');

    document.getElementById('image-title').textContent = `🗺️ ${node}`;
    const display = document.getElementById('image-display');
    const src = getMapImage(node);
    // 圖片若不存在 (onerror)，改顯示提示文字
    display.innerHTML =
        `<img src="${src}" alt="${node}" ` +
        `onerror="this.parentNode.innerHTML='&lt;p class=&quot;image-hint&quot;&gt;（尚無「${node}」的圖片）&lt;/p&gt;'">`;
}

// 6. 依 mapData 自動填入起點／終點下拉選單
function populateMapSelects() {
    // 依照 mapData 的資料順序（即試算表的順序）列出所有地圖
    const names = getAllMapNames();

    const startSelect = document.getElementById('start');
    const endSelect = document.getElementById('end');

    for (const name of names) {
        startSelect.add(new Option(name, name));
        endSelect.add(new Option(name, name));
    }

    // 預設起點選第一個、終點選最後一個，避免起訖相同
    if (names.length > 0) {
        startSelect.value = names[0];
        endSelect.value = names[names.length - 1];
    }
}

// 網頁載入完成後自動建立選單
document.addEventListener('DOMContentLoaded', populateMapSelects);
