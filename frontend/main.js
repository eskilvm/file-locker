
document.getElementById("submit_button").addEventListener("click", submit_files);
document.getElementById("fetch_button").addEventListener("click", fetch_file);

let input_files = document.getElementById("input_files");
let password = document.getElementById("password");
let locker_id = document.getElementById("locker_id");
let upload_error = document.getElementById("upload_error");
let id_input = document.getElementById("id_input");
let password_input = document.getElementById("password_input");
let download_area = document.getElementById("download_area");
let download_error = document.getElementById("download_error");

const maxFileSize = 101 * 1024 * 1024;

function submit_files()
{
    const files = input_files.files;
    if (files.length === 0)
    {
        upload_error.innerText= "No files submitted";
        return;
    }

    if (!password.value)
    {
        upload_error.innerText= "Password is requried to upload";
        return;
    }

    if (password.value.length < 8)
    {
        upload_error.innerText = "Password should be 8 characters or more";
        return;
    }

    if (files[0].size > maxFileSize)
    {
        upload_error.innerText = `Max file size is ${maxFileSize}mb`;
        return;
    }

    upload_error.innerText="";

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
    const file_name = new TextEncoder().encode(file[0].name);
    const file_data = new Uint8Array(await file[0].arrayBuffer());

    const combined = new Uint8Array(4 + file_name.length + file_data.length);
    const view = new DataView(combined.buffer);
    view.setUint32(0, file_name.length);

    combined.set(file_name, 4);
    combined.set(file_data, 4 + file_name.length);

    console.log(Array.from(data.encKey).map(b => b.toString(16).padStart(2, '0')).join(''));

    // Handle web workers 
    const worker = new Worker('crypto_worker.js');
    worker.onmessage = (e) => upload_file(id, auth_key_hash, e.data);
    worker.postMessage({
        type: 'encrypt',
        file_data: combined,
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

function fetch_file()
{
    download_error.innerText = "";
    download_area.innerHTML = "";

    if (!password_input.value || !id_input.value)
    {
        download_error.innerText = "Fetching failed. Ensure that ID and password are correct";
        return;
    }

    const worker = new Worker('crypto_worker.js');
    worker.onmessage = (e) => 
    {
        worker.terminate();
        download_file(e.data, id_input.value);
    }
    worker.postMessage({ type:'keygen', password: password_input.value, id: id_input.value});

}

async function download_file(keys, id)
{
    const hash = await hash_auth_key(keys.authKey);
    const auth_key_hash = Array.from(hash).map(b => b.toString(16).padStart(2, '0')).join('');

    const response = await fetch('http://localhost:3000/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json'},
        body: JSON.stringify({ id: id, authHash: auth_key_hash})
    });

    if (!response.ok)
    {
        download_error.innerText = "Fetching failed. Ensure that ID and password are correct";
        return;
    }

    const encrypted = new Uint8Array(await response.arrayBuffer());

    const worker = new Worker('crypto_worker.js');
    worker.onmessage = (e) => 
    {
        worker.terminate;
        save_file(e.data);
    }
    worker.postMessage({ type:'decrypt', file_data: encrypted, enc_key: keys.encKey });
}

function save_file(data)
{
    if (data.ret !== 0)
    {
        download_error.innerText = "Fetching failed. Ensure that ID and password are correct";
        return;
    }

    download_error.innerText = "";

    const combined = data.result;
    const view = new DataView(combined.buffer, combined.byteOffset, combined.byteLength);
    const name_len = view.getUint32(0);
    const file_name = new TextDecoder().decode(combined.slice(4, 4 + name_len));
    const file_data = combined.slice(4 + name_len);

    const url = URL.createObjectURL(new Blob([file_data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = file_name;
    a.text = file_name;

    download_area.innerHTML="";
    download_area.appendChild(a);
    download_area.appendChild(del_button);
}