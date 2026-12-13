const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('node:fs');

const multer = require('multer') // For handling file transfer
const upload = multer({ storage: multer.memoryStorage() });

const app = express();

app.use(express.static(path.join(__dirname, '../frontend')));
app.use(cors());

// test route
app.get('/', (req, res) => {
    res.send('Hello, from server!');
});

app.post('/upload', upload.single('file'), (req, res) => {
    console.log("file recieved");

    const id = req.body.id;
    const authHash = req.body.authHash;
    const fileBuffer = req.file.buffer;
    const fileName = req.file.originalname;

    // Save file here
    const uploadPath = path.resolve(__dirname, '../storage', `${id}.enc`);
    fs.writeFile(uploadPath, fileBuffer, err => {
        if (err) {
            console.log(err);
        } else {
            console.log("file write success");
        }
    })

    res.json({ ok: true });
});

// Server setup
const port = 3000;
app.listen(port, () =>{
    console.log(`Server is running on port ${3000}`);
});

app.on('error', (err) => console.error('server error:', err));
app.on('close', () => console.log('server closed'));
process.on('exit', (code) => console.log('exit code:', code));