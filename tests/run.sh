# все проверки сразу; three.min.js r128 ждём в /tmp/t/package/build
cd "$(dirname "$0")/.."; export NODE_PATH=$(npm root -g)
for k in quest fight body save walk; do timeout 170 node tests/play.js $k & done; wait
