importScripts('crypto.js');

let Module;
let ready = createModule().then(m => {Module = m; });

self.onmessage = async (e) => {
    await ready;
    const { type, password, id} = e.data;

    if (type == 'keygen')
    {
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


}