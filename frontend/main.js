document.getElementById("submit_button").addEventListener("click", submit_files);

let input_files = document.getElementById("input_files");
let password = document.getElementById("password");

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
    worker.onmessage = (e) => encrypt_files(e.data, files);
    worker.postMessage({ type:'keygen', password: password.value, id: uuid});
}

async function encrypt_files(data, file)
{
    const enc_key = data["encKey"];
    const file_data = new Uint8Array(await file[0].arrayBuffer());

    const worker = new Worker('crypto_worker.js');
    worker.onmessage = (e) => console.log("File encrypted", e.data);
    worker.postMessage({
        type: 'encrypt',
        file_data: file_data,
        file_name: file[0].name,
        enc_key: enc_key
    });
}