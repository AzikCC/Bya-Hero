#!/bin/sh
# Compiles the app and the tests into a clean "out" folder.
set -e
cd "$(dirname "$0")"
rm -rf out
mkdir -p out
javac -encoding UTF-8 -d out $(find src test -name '*.java')
echo "Build OK -> out/"
