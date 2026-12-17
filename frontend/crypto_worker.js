importScripts('crypto.js');

let Module;
let ready = createModule().then(m => {Module = m; });

self.onmessage = async (e) => {
    await ready;

    if (e.data.type === 'keygen')
    {
        const { type, password, id} = e.data;
        const generate_keys = Module.cwrap('generate_keys', 'number', 
            ['string', 'string', 'number', 'number']);

        const encPtr = Module._malloc(32);
        const authPtr = Module._malloc(32);
        const ret = generate_keys(password, id, encPtr, authPtr);
        const encKey = Module.HEAPU8.slice(encPtr, encPtr + 32);
        const authKey = Module.HEAPU8.slice(authPtr, authPtr + 32);
        Module._free(encPtr);
        Module._free(authPtr);
            
        self.postMessage({ type:'keygen', ret, encKey, authKey });
    }
    else if (e.data.type === 'encrypt')
    {
        const { file_data, file_name, enc_key } = e.data;
    
        const encrypt = Module.cwrap('encrypt', 'number', ['string', 'string', 'number']);
    
        const keyPtr = Module._malloc(32);
        Module.HEAPU8.set(enc_key, keyPtr);
    
        Module.FS.writeFile('input.bin', file_data);
        const ret = encrypt('input.bin', 'output.bin', keyPtr);
    
        let result = null;
        if (ret === 0)
        {
            result = Module.FS.readFile('output.bin');
        }
    
        Module.FS.unlink('input.bin');
        Module.FS.unlink('output.bin');
        Module._free(keyPtr);
    
        self.postMessage({ type: 'encrypt', ret, result, target_name: file_name + '.enc' });
    } 
    else if (e.data.type === 'decrypt')
    {
        const { file_data, enc_key} = e.data;

        const decrypt = Module.cwrap('decrypt', 'number', ['string', 'string', 'number']);

        const keyPtr = Module._malloc(32);
        Module.HEAPU8.set(enc_key, keyPtr);
        
        Module.FS.writeFile('input.bin', file_data);
        const ret = decrypt('input.bin', 'output.bin', keyPtr);
        
        let result = null;
        if (ret === 0)
        {
            result = Module.FS.readFile('output.bin');
        }
    
        Module.FS.unlink('input.bin');
        Module.FS.unlink('output.bin');
        Module._free(keyPtr);
    
        self.postMessage({ type: 'decrypt', ret, result });
    }


}