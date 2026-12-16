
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
    // Set variables
    const enc_key = data["encKey"];
    const auth_key = data["authKey"]
    const hash = await hash_auth_key(auth_key);
    const auth_key_hash = Array.from(hash).map(b => b.toString(16).padStart(2, '0')).join('');

    // Prepend file name to file data
    const file_name = new TextEncoder().encode(file.name);
    const file_data = new Uint8Array(await file[0].arrayBuffer());

    const combined = new Uint8Array(4 + file_name.length + file_data.length);
    const view = new DataView(combined.buffer);
    view.setUint32(0, file_name.length);

    combined.set(file_name, 4);
    combined.set(file_data, 4 + file_name.length);

    // Handle web workers 
    const worker = new Worker('crypto_worker.js');
    worker.onmessage = (e) => upload_file(id, auth_key_hash, e.data);
    worker.postMessage({
        type: 'encrypt',
        file_data: file_data,
        file_name: file[0].name,
        enc_key: enc_key
    });
}

async function upload_file(id, auth_key_hash, data)
{
    const form = new FormData();
    form.append('id', id);
    form.append('authHash', auth_key_hash);
    form.append('file', new Blob([data.result]), data.target_name);

    const response = await fetch('http://localhost:3000/upload', {
        method: 'POST',
        body: form
    });
    const json = await response.json();
}

async function hash_auth_key(auth_key)
{
    const digest = await crypto.subtle.digest('SHA-256', auth_key);
    return new Uint8Array(digest); 
}