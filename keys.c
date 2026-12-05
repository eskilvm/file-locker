#include <stdio.h>
#include <string.h>
#include <sodium.h>

#define PASSWORD "test password number 2"
#define KEY_LEN crypto_box_SEEDBYTES

/* derives a master key based on password and id */
int derive_master_key(unsigned char master[crypto_kdf_KEYBYTES], const char *password, const char *id)
{
    unsigned char salt[crypto_pwhash_SALTBYTES];

    // Generates a salt from the id by hashing using BLAKDE2b 
    crypto_generichash(salt, sizeof salt, (const unsigned char *)id, strlen(id), NULL, 0);

    // Generates a master key from password and salt using Argon2id v1.3
    if (crypto_pwhash(master, crypto_kdf_KEYBYTES, password, strlen(password), salt, crypto_pwhash_OPSLIMIT_INTERACTIVE, crypto_pwhash_MEMLIMIT_INTERACTIVE, crypto_pwhash_ALG_ARGON2ID13) != 0)
    {
        printf("master key generation failed\n");
        return 1;
    }
    
    char hex[crypto_kdf_KEYBYTES * 2 + 1];
    sodium_bin2hex(hex, sizeof hex, master, crypto_kdf_KEYBYTES);
    return 0;
}

/* derives encryption key and authentication key based on master key */
int derive_subkeys(unsigned char enc_key[32], unsigned char auth_key[32], unsigned char master[crypto_kdf_KEYBYTES])
{
    crypto_kdf_keygen(master);

    crypto_kdf_derive_from_key(enc_key, 32, 1, "keys____", master);
    crypto_kdf_derive_from_key(auth_key, 32, 2, "keys____", master);
   
    char hex_enc[32 * 2 + 1];
    sodium_bin2hex(hex_enc, sizeof hex_enc, enc_key, 32);
    
    char hex_auth[32 * 2 + 1];
    sodium_bin2hex(hex_auth, sizeof hex_auth, auth_key, 32);
    return 0;
}

/* generate encryption and authentication keys */
int generate_keys(const char *password, const char *ID, unsigned char enc_key[32], unsigned char auth_key[32])
{
    if (sodium_init() == -1)
    {
        return -1;
    }

    unsigned char master[crypto_kdf_KEYBYTES];
    
    if (derive_master_key(master, password, ID) != 0)
    {
        return 1;
    }
    derive_subkeys(enc_key, auth_key, master);
    return 0;
}

