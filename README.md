# File-locker 

## What is file-locker?
File-locker is a web-based, end-to-end encrypted storage solution for your files. The webapp allows user to upload a file along with a password. The file is encrypted in the browser with a key derived from the password, and only the encrypted file is uploaded. The user receives a unique ID. When the user wants to fetch the file they input the ID and the password, and the site will hand back the file for the user to download.   

"The file is encrypted in the browser with a key derived from the password, and only the encrypted file is uploaded. The user receives a unique ID."

The repo also contains a simple [threat model](File_locker_threat_model.pdf) for the project. 
## How to run
### Requirements
- Docker (optional), or Node.js 26+ and npm
### Run with Docker
To run the project with Docker, run the following commands
```
git clone https://github.com/eskilvm/file-locker.git
cd file-locker
mkdir -p data storage
docker compose up --build
```
Wait for docker to build the container, and go to `http://localhost:3000/` in your browser to use the application.

You only need to build the container the first time. After than you can use 

`docker compose up`

### Run without Docker
```
git clone https://github.com/eskilvm/file-locker.git
cd file-locker/backend
npm install
node server.js
```
Go to `http://localhost:3000/` in your browser to use the application.

## End-to-end encryption