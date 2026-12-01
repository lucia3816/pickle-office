#!/usr/bin/env python3
"""세화 W.P 작업실 — 평문 데이터(data.json)를 AES-256-GCM 으로 잠그는 스크립트.

저장소에는 이 스크립트와 암호문(encrypted-data.js)만 올라갑니다.
평문(data.json)과 비밀번호 파일(.lock-key)은 .gitignore 로 막혀 있습니다.

    python3 encrypt.py                 # .lock-key(또는 WP_PASSPHRASE) 로 잠그기
    python3 encrypt.py --pin 1234      # 비밀번호를 직접 줄 때 (셸 기록에 남으니 주의)
    python3 encrypt.py --new-key       # .lock-key 를 새로 만들기 (표준입력으로 비밀번호)
    python3 encrypt.py --check         # 지금 올라가 있는 암호문이 열리는지 확인만

암호 방식
  · 키 유도: PBKDF2-HMAC-SHA256, 600,000회, 랜덤 salt 16바이트
  · 암호화 : AES-256-GCM, 랜덤 IV 12바이트, 인증 태그 포함
  · 비밀번호는 어디에도 저장되지 않습니다(키 파일은 저장소 밖, .gitignore).
"""
from __future__ import annotations

import argparse
import base64
import datetime as dt
import getpass
import hashlib
import json
import os
import re
import secrets
import sys
from pathlib import Path

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = Path(__file__).resolve().parent
DATA_PATH = ROOT / "data.json"
OUT_PATH = ROOT / "encrypted-data.js"
INDEX_PATH = ROOT / "index.html"
KEY_PATH = ROOT / ".lock-key"
GITIGNORE_PATH = ROOT / ".gitignore"

ITERATIONS = 600_000
MIN_ITERATIONS = 100_000
SALT_BYTES = 16
IV_BYTES = 12


def derive_key(passphrase: str, salt: bytes, iterations: int) -> bytes:
    if iterations < MIN_ITERATIONS:
        raise SystemExit(f"iterations 는 {MIN_ITERATIONS} 이상이어야 합니다.")
    return hashlib.pbkdf2_hmac("sha256", passphrase.encode("utf-8"), salt, iterations, dklen=32)


def read_passphrase(args) -> str:
    if args.pin:
        return args.pin.strip()
    env = os.environ.get("WP_PASSPHRASE")
    if env:
        return env.strip()
    key_file = Path(args.key_file) if args.key_file else KEY_PATH
    if key_file.exists():
        saved = key_file.read_text(encoding="utf-8").strip()
        if saved:
            return saved
    # 저장된 비밀번호가 없으면 한 번 물어보고 .lock-key 에 남깁니다.
    first = getpass.getpass("작업실 비밀번호: ")
    if not first:
        raise SystemExit("비밀번호가 비어 있습니다.")
    if getpass.getpass("한 번 더: ") != first:
        raise SystemExit("두 번의 입력이 달라요.")
    key_file.write_text(first + "\n", encoding="utf-8")
    key_file.chmod(0o600)
    print(f"비밀번호를 {key_file.name} 에 저장했어요 (저장소에는 올라가지 않습니다).")
    return first


def load_plaintext() -> bytes:
    if not DATA_PATH.exists():
        raise SystemExit("data.json 이 없습니다. 평문 데이터를 먼저 두세요.")
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    # 저장소 크기를 줄이려고 공백 없이 직렬화합니다.
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode("utf-8")


def check_gitignore() -> None:
    try:
        lines = [ln.strip() for ln in GITIGNORE_PATH.read_text(encoding="utf-8").splitlines()]
    except FileNotFoundError:
        print("⚠️  .gitignore 가 없습니다. data.json 이 커밋되지 않도록 꼭 확인하세요.", file=sys.stderr)
        return
    for needed in ("data.json", ".lock-key"):
        if needed not in lines:
            print(f"⚠️  .gitignore 에 '{needed}' 가 없습니다.", file=sys.stderr)


def build_js(payload: dict) -> str:
    body = json.dumps(payload, separators=(",", ":"))
    stamp = dt.datetime.now().astimezone().strftime("%Y-%m-%d %H:%M %Z")
    return (
        "/* 암호화된 작업실 데이터 · plain text 는 이 저장소에 없습니다.\n"
        f"   생성 {stamp} · encrypt.py 로만 다시 만드세요. */\n"
        f"window.__WP_LOCK__={body};\n"
    )


def bump_cache_version(stamp: str) -> None:
    """index.html 의 스크립트·스타일 ?v= 값을 새로 찍어 GitHub Pages 캐시를 비웁니다."""
    if not INDEX_PATH.exists():
        return
    html = INDEX_PATH.read_text(encoding="utf-8")

    def repl(m: re.Match) -> str:
        return f'{m.group(1)}="{m.group(2)}?v={stamp}"'

    new = re.sub(r'(src|href)="((?:encrypted-data|app)\.js|styles\.css)(?:\?v=[^"]*)?"', repl, html)
    if new != html:
        INDEX_PATH.write_text(new, encoding="utf-8")


def cmd_check() -> int:
    if not OUT_PATH.exists():
        print("encrypted-data.js 가 없습니다.")
        return 1
    raw = OUT_PATH.read_text(encoding="utf-8")
    m = re.search(r"window\.__WP_LOCK__=(\{.*\});", raw, re.S)
    if not m:
        print("암호문 형식을 읽지 못했습니다.")
        return 1
    payload = json.loads(m.group(1))
    try:
        pin = read_passphrase(argparse.Namespace(pin=None, key_file=None))
    except SystemExit:
        raise
    salt = base64.b64decode(payload["salt"])
    iv = base64.b64decode(payload["iv"])
    ct = base64.b64decode(payload["ct"])
    key = derive_key(pin, salt, int(payload["iter"]))
    try:
        plain = AESGCM(key).decrypt(iv, ct, None)
    except Exception:
        print("❌ 이 비밀번호로는 열리지 않습니다.")
        return 1
    data = json.loads(plain.decode("utf-8"))
    print(f"✅ 열립니다 · 항목 {len(data.get('items', []))}건 · iter {payload['iter']}")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="작업실 데이터 암호화")
    ap.add_argument("--pin", help="비밀번호를 직접 지정")
    ap.add_argument("--key-file", help="비밀번호를 읽을 파일 (기본 .lock-key)")
    ap.add_argument("--new-key", action="store_true", help=".lock-key 를 새로 만들기")
    ap.add_argument("--check", action="store_true", help="지금 암호문이 열리는지만 확인")
    args = ap.parse_args()

    if args.check:
        return cmd_check()

    if args.new_key:
        pin = getpass.getpass("새 작업실 비밀번호: ")
        if not pin or getpass.getpass("한 번 더: ") != pin:
            raise SystemExit("입력이 비었거나 서로 달라요.")
        KEY_PATH.write_text(pin + "\n", encoding="utf-8")
        KEY_PATH.chmod(0o600)
        print(f"{KEY_PATH.name} 를 새로 만들었습니다.")

    plaintext = load_plaintext()
    pin = read_passphrase(args)

    salt = secrets.token_bytes(SALT_BYTES)
    iv = secrets.token_bytes(IV_BYTES)
    key = derive_key(pin, salt, ITERATIONS)
    ciphertext = AESGCM(key).encrypt(iv, plaintext, None)

    # 쓰기 전에 방금 만든 키로 열어 봅니다(왕복 확인).
    assert AESGCM(key).decrypt(iv, ciphertext, None) == plaintext

    payload = {
        "v": 1,
        "kdf": "PBKDF2-SHA256",
        "iter": ITERATIONS,
        "cipher": "AES-256-GCM",
        "salt": base64.b64encode(salt).decode("ascii"),
        "iv": base64.b64encode(iv).decode("ascii"),
        "ct": base64.b64encode(ciphertext).decode("ascii"),
    }
    js = build_js(payload)
    OUT_PATH.write_text(js, encoding="utf-8")
    OUT_PATH.chmod(0o644)

    stamp = dt.datetime.now().strftime("%Y%m%d%H%M")
    bump_cache_version(stamp)
    check_gitignore()

    print(f"✅ {OUT_PATH.name} 작성 · 평문 {len(plaintext):,}B → 암호문 {len(js):,}B · iter {ITERATIONS:,}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
