# File-locker 
![homescreen image](file_locker_readme_img.png)
## What is file-locker?
File-locker is a web-based, end-to-end encrypted storage solution for your files. The webapp allows user to upload a file along with a password. The file is encrypted in the browser with a key derived from the password, and only the encrypted file is uploaded. The user receives a unique ID. When the user wants to fetch the file they input the ID and the password, and the site will hand back the file for the user to download.   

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
The application is end-to-end encrypted. When a file and password is uploaded, a unique ID is generated 
using a CSPRNG. Webworkers run webassembly to efficiently generate an encryption key and an authentication key
based on the ID and password using argon2id. The encryption key is used to encrypt the file, which is sent with the SHA-256 hash of the authentication key to the server.

When a user fetches a file with the same password and ID, the application will generate the same keys. It will use the ID and authentication key to fetch the file from the server before decrypting, and passing the file 
back to the owner.  