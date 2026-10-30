#!/bin/bash

KEYS_DIR="./keys"
PRIVATE_KEY="$KEYS_DIR/private-key.pem"
PUBLIC_KEY="$KEYS_DIR/public-key.pem"

mkdir -p "$KEYS_DIR"

if [ ! -f "$PRIVATE_KEY" ]; then
    openssl genrsa -out "$PRIVATE_KEY" 2048
    chmod 600 "$PRIVATE_KEY"
    rm -f "$PUBLIC_KEY"
fi


if [ ! -f "$PUBLIC_KEY" ]; then
    openssl rsa -in "$PRIVATE_KEY" -pubout -out "$PUBLIC_KEY"
fi