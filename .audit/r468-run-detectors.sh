#!/bin/bash
cd /home/junze/gamezipper.com
node .audit/r332-atomic-consistency.js > .audit/r468-atomic.out 2>&1
node .audit/r339-nominate.js > .audit/r468-nominate.out 2>&1
python3 .audit/r456-fingerprint2.py > .audit/r468-fingerprint2.out 2> .audit/r468-fingerprint2.err
node .audit/r338-d21-dup-levels.js --all > .audit/r468-d21.out 2>&1
node .audit/r338-d21-advertised-axes.js > .audit/r468-axes.out 2>&1
node scripts/audit-uniqueness-gates.js > .audit/r468-uniqueness-gate.out 2>&1
python3 scripts/gz-link-leak-detector.py > .audit/r468-linkleak.out 2>&1
python3 .audit/r411-d21-chunked-catalog.py > .audit/r468-d21-chunked.out 2>&1
echo DONE_ALL
