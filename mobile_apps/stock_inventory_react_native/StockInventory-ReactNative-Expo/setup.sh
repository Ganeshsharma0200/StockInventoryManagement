#!/bin/bash

# Stock Manager - Quick Setup Script
# This script automates the initial setup process

set -e

echo "╔═══════════════════════════════════════════════════════╗"
echo "║   Stock Manager - Inventory Management App           ║"
echo "║            Quick Setup Script                         ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""

# Check Node.js
echo "🔍 Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+"
    exit 1
fi
echo "✓ Node.js: $(node --version)"

if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm"
    exit 1
fi
echo "✓ npm: $(npm --version)"

# Check Expo CLI
if ! command -v expo &> /dev/null; then
    echo "⚠️  Expo CLI not found. Installing..."
    npm install -g expo-cli
else
    echo "✓ Expo CLI installed"
fi

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "⚙️  Setting up environment..."
if [ ! -f ".env.local" ]; then
    cp .env.example .env.local
    echo "✓ Created .env.local"
    echo ""
    echo "⚠️  Please edit .env.local with your Firebase credentials:"
    echo "   - EXPO_PUBLIC_FIREBASE_API_KEY"
    echo "   - EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN"
    echo "   - EXPO_PUBLIC_FIREBASE_PROJECT_ID"
    echo "   - EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET"
    echo "   - EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID"
    echo "   - EXPO_PUBLIC_FIREBASE_APP_ID"
else
    echo "✓ .env.local already exists"
fi

echo ""
echo "╔═══════════════════════════════════════════════════════╗"
echo "║           Setup Complete! 🎉                          ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""
echo "Next steps:"
echo "1. Edit .env.local with your Firebase credentials"
echo "2. Run: npm start"
echo "3. Choose platform:"
echo "   • Press 'a' for Android"
echo "   • Press 'i' for iOS"
echo "   • Press 'w' for Web"
echo ""
echo "📚 Documentation:"
echo "   • README.md - Overview and features"
echo "   • SETUP.md - Detailed setup guide"
echo "   • FEATURES.md - Advanced features"
echo ""
