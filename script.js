// 1. 定義地圖的鄰接表 (地圖關係)
const mapGraph = {
    'A': ['B', 'C'],
    'B': ['D'],
    'C': ['E'],
    'D': ['E'],
    'E': [] // E 是終點，沒有連到其他地方
};

// 2. BFS 演算法核心函數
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
        let neighbors = mapGraph[current] || [];
        for (let neighbor of neighbors) {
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
        // 將陣列 ['A', 'C', 'E'] 轉換成 "A ➔ C ➔ E" 的字串
        resultDiv.innerHTML = `📍 最佳導航路線：<br><span style="color: #28a745; font-size: 20px;">${path.join(' ➔ ')}</span>`;
    } else {
        resultDiv.innerHTML = `❌ 抱歉，從 地圖 ${startNode} 無法到達 地圖 ${endNode}。`;
    }
}