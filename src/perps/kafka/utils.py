import base64
import os
from Crypto.Cipher import AES
from Crypto.Random import get_random_bytes
from django.conf import settings

key = base64.b64decode(os.environ.get("ENCRYPT_KEY"))


def encrypt(text: str) -> str:
    iv = get_random_bytes(12)
    cipher = AES.new(key, AES.MODE_GCM, nonce=iv)
    ciphertext, tag = cipher.encrypt_and_digest(text.encode("utf-8"))
    return base64.b64encode(iv + tag + ciphertext).decode("utf-8")


def decrypt(b64: str) -> str:
    data = base64.b64decode(b64)
    iv = data[:12]
    tag = data[12:28]
    ciphertext = data[28:]
    cipher = AES.new(key, AES.MODE_GCM, nonce=iv)
    return cipher.decrypt_and_verify(ciphertext, tag).decode("utf-8")
