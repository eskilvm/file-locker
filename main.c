#include <stdio.h>
#include <string.h>
#include <sodium.h>

int generate_keys(const char *password, const char *ID, unsigned char enc_key[32], unsigned char auth_key[32]);

int encrypt(const char *source_file, const char *target_file, const unsigned char key[crypto_secretstream_xchacha20poly1305_KEYBYTES]);

int decrypt(const char *source_file, const char *target_file, const unsigned char key[crypto_secretstream_xchacha20poly1305_KEYBYTES]);

static int write_testfile(const char *path)
{
    FILE *fp = fopen(path, "wb");
    if (fp == NULL)
    {
        return -1;
    }
    for (int i = 0; i < 10000; i++)
    {
        fputc(i % 251, fp);
    }
    fclose(fp);
    return 0;
}

static int files_equal(const char *a, const char *b)
{
    FILE *fa = fopen(a, "rb");
    FILE *fb = fopen(b, "rb");
    int ca, cb;
    int equal = 1;

    if (fa == NULL || fb == NULL)
    {
        if (fa) fclose(fa);
        if (fb) fclose(fb);
        return 0;
    }
    do
    {
        ca = fgetc(fa);
        cb = fgetc(fb);
        if (ca != cb)
        {
            equal = 0;
            break;
        }
    } while (ca != EOF);

    fclose(fa);
    fclose(fb);
    return equal;
}

int main(void)
{
    const char *password = "test password number 2";
    const char *id = "1234";
    unsigned char enc_key[32];
    unsigned char auth_key[32];

    if (generate_keys(password, id, enc_key, auth_key) != 0)
    {
        printf("key generation failed\n");
        return 1;
    }

    if (write_testfile("testfil.txt") != 0)
    {
        printf("could not create test file\n");
        return 1;
    }

    if (encrypt("testfil.txt", "enc_testfil.txt", enc_key) != 0)
    {
        printf("encryption failed\n");
        return 1;
    }

    if (decrypt("enc_testfil.txt", "dec_testfil.txt", enc_key) != 0)
    {
        printf("decryption failed\n");
        return 1;
    }

    if (!files_equal("testfil.txt", "dec_testfil.txt"))
    {
        printf("test failed: decrypted file differs from original\n");
        return 1;
    }

    sodium_memzero(enc_key, sizeof enc_key);
    sodium_memzero(auth_key, sizeof auth_key);

    printf("test passed\n");
    return 0;
}
