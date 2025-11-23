// app.js
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
// 只保留這個 PORT（給本機 + Zeabur 用）
const PORT = process.env.PORT || 3000;

// 設定樣板引擎
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 讓 Express 會解析表單 / JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// 靜態檔案 (之後可放 CSS, 圖片)
app.use(express.static(path.join(__dirname, 'public')));

// 顯示保單填寫表單
app.get('/apply', (req, res) => {
  res.render('form'); // 對應 views/form.ejs
});

// 接收保單表單資料
app.post('/apply', (req, res) => {
  const formData = req.body;

  // 簡單必填檢查
  const requiredFields = ['name', 'idNumber', 'phone', 'crop', 'area', 'location'];
  const missing = requiredFields.filter(
    (field) => !formData[field] || formData[field].trim() === ''
  );

  if (missing.length > 0) {
    return res.status(400).send(`以下欄位為必填：${missing.join(', ')}`);
  }

  // 把資料存成 JSON 檔（最簡單的版本）
  const dataDir = path.join(__dirname, 'data');
  const filePath = path.join(dataDir, 'applications.json');

  // 確保 data 資料夾存在
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
  }

  let current = [];
  if (fs.existsSync(filePath)) {
    const raw = fs.readFileSync(filePath, 'utf-8');
    if (raw.trim() !== '') {
      current = JSON.parse(raw);
    }
  }

  // 加上時間戳記
  formData.createdAt = new Date().toISOString();
  current.push(formData);

  fs.writeFileSync(filePath, JSON.stringify(current, null, 2), 'utf-8');

  // 回應給農民看的成功頁面
  res.render('success', { name: formData.name });
});

// 啟動伺服器
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/apply`);
});
