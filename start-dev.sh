#!/bin/bash

echo "🚀 Starting Pakrate Development Environment..."
echo ""

cd pakrate-api
npm install 2>/dev/null
node src/index.js &

cd ../app
npm install 2>/dev/null
npm run dev &

echo ""
echo "🎉 Pakrate is running!"
echo "📍 Frontend: http://localhost:5173"
echo "📍 Backend: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop"

wait
