const express = require('express');
const app = express();

// test route
app.get('/', (request, response) => {
    response.send('Hello, from server!');
});

app.post('/upload', (req, res) => {
    const id = req.body.id;
    const authHash = request.body.authHash;
    const fileBuffer = request.file.buffer;

    // Save file here

    res.json({ ok: true });
});

// Server setup
const port = 3000;
app.listen(port, () =>{
    console.log(`Server is running on port ${3000}`);
});