const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('node:fs');
const Database = require('better-sqlite3');
const multer = require('multer'); // For handling file transfer
const { rateLimit } = require('express-rate-limit');
const winston = require('winston'); // For logging

const maxFileSize = 101 * 1024 * 1024;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: maxFileSize} });
const app = express();

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: path.join(__dirname, '../backend/log.log') })
    ]
});

const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute window
    limit: 6,
    standardHeaders: true
});

app.use(express.static(path.join(__dirname, '../frontend')));
app.use(cors());
app.use(express.json());
app.use(['/upload', '/download'], limiter);

// Database setup
const db = new Database(path.join(__dirname, 'data.db'));
const query = `
    CREATE TABLE IF NOT EXISTS files (
        id TEXT PRIMARY KEY,
        auth_hash TEXT NOT NULL,
        file_name TEXT NOT NULL,
        size BIGINT NOT NULL,
        created_at TIMESTAMPZ NOT NULL DEFAULT ${Date.now()}
    )
` ;
db.exec(query);
// Database queries
const insert = db.prepare('INSERT INTO files (id, auth_hash, file_name, size) VALUES (?, ?, ?, ?)');
const find = db.prepare('SELECT auth_hash FROM files WHERE id = ?')

app.post('/upload', upload.single('file'), (req, res) => {
    console.log("file recieved");
    logger.info('File recieved');

    const id = req.body.id;
    const authHash = req.body.authHash;
    const fileBuffer = req.file.buffer;
    const fileName = id + ".enc";
    const size = req.file.size;

    // Validating fields
    const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!UUID.test(id)) return res.status(400).json({ ok: false });
    const validAuthHash = /^[0-9a-f]{64}$/i;
    if (!validAuthHash.test(String(authHash))) return res.status(400).json({ ok: false });

    // Save file here
    const filePath = path.resolve(__dirname, '../storage', `${fileName}`);
    fs.writeFile(filePath, fileBuffer, err => {
        if (err) {
            console.log(err);
        } else {
            update_db(id, authHash, fileName, size)
        }
    })

    res.json({ ok: true });
});

app.post('/download', (req, res) => {
    const id = req.body.id;
    const authHash = req.body.authHash;
    
    row = find.get(id);

    if (!row || row.auth_hash !== authHash) {
        return res.status(404).json({ ok: false });
    }

    res.sendFile(path.join(__dirname, '../storage/', `${id}.enc`));7
    return;
})

async function update_db(id, authHash, fileName, size) {
    insert.run(id, authHash, fileName, size);
}

// Server setup
const port = 3000;
app.listen(port, () =>{
    console.log(`Server is running on port ${3000}`);
});

app.on('error', (err) => console.error('server error:', err));
app.on('close', () => console.log('server closed'));
process.on('exit', (code) => console.log('exit code:', code));