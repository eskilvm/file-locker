const express = require('express');
const app = express();

// test route
app.get('/', (request, response) => {
        response.send('Hello, from server!');
});

// Server setup
const port = 3000;
app.listen(port, () =>{
    console.log(`Server is running on port ${3000}`);
});