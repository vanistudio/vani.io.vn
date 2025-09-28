const express = require('express');
const app = express();
const handlebars = require('express-handlebars');
const hbsHelpers = require('./helpers/handlebars.helper');
const path = require('path');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const server = require('http').createServer(app);
const indexRoute = require('./routes/index.route');
require('dotenv').config();

const hbs = handlebars.create({
    extname: '.hbs',
    layoutsDir: path.join(__dirname, 'views/layouts'),
    partialsDir: path.join(__dirname, 'views/partials'),
    defaultLayout: "main",
    runtimeOptions: {
        allowProtoPropertiesByDefault: true,
        allowProtoMethodsByDefault: true
    },
    helpers: hbsHelpers
});

app.engine('hbs', hbs.engine)
app.set('view engine', 'hbs')
app.set('views', path.join(__dirname, 'views'))
app.use(cors());
app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(indexRoute);
const PORT = parseInt(process.env.PORT) || 5000;

if (isNaN(PORT) || PORT < 1 || PORT > 65535) {
    console.error('❌ Cổng không hợp lệ. Hãy đặt giá trị từ 0 đến 65535.');
    process.exit(1);
}

server.listen(PORT, () => {
    console.log(`Cổng Kết Nối: ${PORT}`);
}).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`⚠️ Cổng ${PORT} đã được sử dụng! Hãy thử cổng khác.`);
        console.log("🔍 Đang tìm cổng trống...");
        const newPort = PORT + 1;
        server.listen(newPort, () => {
            console.log(`✅ Máy chủ đã chuyển sang cổng: ${newPort}`);
        });
    } else {
        console.error("❌ Lỗi khởi động máy chủ:", err);
    }
});

process.on('SIGINT', () => {
    server.close(() => {
        console.log('🛑 Máy chủ đã dừng hoạt động.');
        process.exit(0);
    });
});
