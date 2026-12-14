const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('node:fs');
const database = require('better-sqlite3');
const multer = require('multer'); // For handling file transfer

const upload = multer({ storage: multer.memoryStorage() });
const app = express();

app.use(express.static(path.join(__dirname, '../frontend')));
app.use(cors());

// Database setup
const db = new database('data.db');
const query = `
    CREATE TABLE files (
        id TEXT PRIMARY KEY,
        auth_hash TEXT NOT NULL,
        file_name TEXT NOT NULL,
        stored_path TEXT NOT NULL,
        size BIGINT NOT NULL,
        created_at TIMESTAMPZ NOT NULL DEFAULT ${Date.now()}
    )
` ;
db.exec(query);


//const insert = db.prepare('INSERT INTO files (id, auth_hash, file_name, stored_path, size) VALUES (@1, @2, @3, @4, @5)');


// test route
app.get('/', (req, res) => {
    res.send('Hello, from server!');
});

app.post('/upload', upload.single('file'), (req, res) => {
    console.log("file recieved");

    const id = req.body.id;
    const authHash = req.body.authHash;
    const fileBuffer = req.file.buffer;
    const originalname = req.file.originalname;
    const size = req.file.size

    // Save file here
    const storedPath = path.resolve(__dirname, '../storage', `${id}.enc`);
    fs.writeFile(storedPath, fileBuffer, err => {
        if (err) {
            console.log(err);
        } else {
            console.log("file write success");
            update_db(id, authHash, originalname, storedPath, size)
        }
    })

    res.json({ ok: true });
});

async function update_db(id, authHash, originalname, storedPath, size) {
    /*
    await pool.query(
        'INSERT INTO files (id, auth_hash, file_name, stored_path, size) VALUES ($1, $2, $3, $4, $5)',
        [id, authHash, originalname, storedPath, size]
    )
    */
}

// Server setup
const port = 3000;
app.listen(port, () =>{
    console.log(`Server is running on port ${3000}`);
});

app.on('error', (err) => console.error('server error:', err));
app.on('close', () => console.log('server closed'));
process.on('exit', (code) => console.log('exit code:', code));