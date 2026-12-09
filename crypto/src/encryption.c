#include <stdio.h>
#include <sodium.h>

#define CHUNK_SIZE 4096

int encrypt(const char *source_file, const char *target_file,
                   const unsigned char key[crypto_secretstream_xchacha20poly1305_KEYBYTES])
{
    if (sodium_init() < 0)
    {
        return 1;
    }

    unsigned char buf_in[CHUNK_SIZE];
    unsigned char buf_out[CHUNK_SIZE + crypto_secretstream_xchacha20poly1305_HEADERBYTES];
    unsigned char header[crypto_secretstream_xchacha20poly1305_HEADERBYTES];
    crypto_secretstream_xchacha20poly1305_state st;
    FILE               *fp_s, *fp_t;
    unsigned long long out_len;
    size_t             rlen;
    int                eof;
    unsigned char      tag;

    fp_s = fopen(source_file, "rb");
    fp_t = fopen(target_file, "wb");
    crypto_secretstream_xchacha20poly1305_init_push(&st, header, key);
    fwrite(header, 1, sizeof header, fp_t);
    eof = 0;
    while (!eof)
    {
        rlen = fread(buf_in, 1, sizeof buf_in, fp_s);
        eof = feof(fp_s);
        tag = eof ? crypto_secretstream_xchacha20poly1305_TAG_FINAL : 0;
        crypto_secretstream_xchacha20poly1305_push(&st, buf_out, &out_len, buf_in, rlen, NULL, 0, tag);
        fwrite(buf_out, 1, (size_t) out_len, fp_t);
    }
    fclose(fp_t);
    fclose(fp_s);
    return 0;
}

int decrypt(const char *source_file, const char *target_file, 
                   const unsigned char key[crypto_secretstream_xchacha20poly1305_KEYBYTES])
{
    if (sodium_init() < 0)
    {
        return 1;
    }

    unsigned char buf_in[CHUNK_SIZE + crypto_secretstream_xchacha20poly1305_ABYTES];
    unsigned char buf_out[CHUNK_SIZE];
    unsigned char header[crypto_secretstream_xchacha20poly1305_HEADERBYTES];
    crypto_secretstream_xchacha20poly1305_state st;
    FILE               *fp_s, *fp_t;
    unsigned long long out_len;
    size_t             rlen;
    int                eof;
    int                ret = -1;
    unsigned char      tag;

    fp_s = fopen(source_file, "rb");
    fp_t = fopen(target_file, "wb");
    fread(header, 1, sizeof header, fp_s);
    if (crypto_secretstream_xchacha20poly1305_init_pull(&st, header, key) != 0)
    {
        goto ret; // incomplete header
    }
    eof = 0;
    while (!eof)
    {
        rlen = fread(buf_in, 1, sizeof buf_in, fp_s);
        eof = feof(fp_s);
        if (crypto_secretstream_xchacha20poly1305_pull(&st, buf_out, &out_len, &tag, buf_in, rlen, NULL, 0) != 0)
        {
            goto ret; // corrupted chunk
        }

        if (tag == crypto_secretstream_xchacha20poly1305_TAG_FINAL)
        {
            if (!eof)
            {
                goto ret;
            }
        } 
        else 
        {
            if (eof)
            {
                goto ret;
            }
        }
        fwrite(buf_out, 1, (size_t) out_len, fp_t);
    }

    ret = 0;
ret:
    fclose(fp_t);
    fclose(fp_s);
    return ret;
}

/*
int main()
{
    unsigned char key[crypto_secretstream_xchacha20poly1305_KEYBYTES];  
    if (sodium_init() != 0)
    {
        return 1;
    }
    crypto_secretstream_xchacha20poly1305_keygen(key);

    if (encrypt("testfil.txt", "enc_testfil.txt", key) != 0)
    {
        return 1;
    }

    if (decrypt("enc_testfil.txt", "dec_testfil.txt", key) != 0)
    {
        printf("Decryption failed\n");
        return 1;
    }

    printf("success\n");
    return 0;
}
*/
