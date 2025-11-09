#!/bin/bash

echo "🏗️ Malta Construction Project Scheduler Setup"
echo "=============================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Navigate to frontend directory
cd frontend-vue || { echo "❌ frontend-vue directory not found"; exit 1; }

echo "📦 Installing Vue.js dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully!"
    echo ""
    echo "🚀 Setup complete! You can now:"
    echo "   1. Start development server: npm run serve"
    echo "   2. Build for production: npm run build"
    echo "   3. Run linting: npm run lint"
    echo ""
    echo "🌐 Application will be available at: http://localhost:8080"
    echo "📚 API endpoint (when backend is ready): http://localhost:8000/api"
    echo ""
    echo "🇲🇹 Malta Building Standards Features:"
    echo "   • Project list with seasonal predictions"
    echo "   • Malta Standard 260 compliance tracking"
    echo "   • SSL/FFL requirements integration"
    echo "   • Seasonal construction optimization"
    echo "   • AI-powered duration prediction"
    echo "   • Risk assessment with mitigation"
    echo "   • Resource optimization with GA"
    echo ""
else
    echo "❌ Failed to install dependencies. Please check the error messages above."
    exit 1
fi