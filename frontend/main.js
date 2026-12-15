document.getElementById("submit_button").addEventListener("click", submit_files);

let input_files = document.getElementById("input_files");
let password = document.getElementById("password");
let locker_id = document.getElementById("locker_id");

function submit_files()
{
    const files = input_files.files;
    if (files.length === 0)
    {
        console.log("No files submitted");
        return;
    }

    /*
    for (const file of files)
    {
        console.log(file.name);
    }
    */

    if (!password)
    {
        return;
    }

    let uuid = crypto.randomUUID();
    const worker = new Worker('crypto_worker.js');
    worker.onmessage = (e) => encrypt_files(e.data, files, uuid);
    worker.postMessage({ type:'keygen', password: password.value, id: uuid});

    locker_id.innerText = `Your locker ID: ${uuid}`;
}

async function encrypt_files(data, file, id)
{
    const enc_key = data["encKey"];
    const auth_key = data["authKey"]
    const file_data = new Uint8Array(await file[0].arrayBuffer());

    const worker = new Worker('crypto_worker.js');
    worker.onmessage = (e) => upload_file(id, auth_key, e.data);
    worker.postMessage({
        type: 'encrypt',
        file_data: file_data,
        file_name: file[0].name,
        enc_key: enc_key
    });
}

async function upload_file(id, authKey, data)
{
    const form = new FormData();
    form.append('id', id);
    form.append('authHash', authKey);
    form.append('file', new Blob([data.result]), data.target_name);

    const response = await fetch('http://localhost:3000/upload', {
        method: 'POST',
        body: form
    });
    const json = await response.json();
}