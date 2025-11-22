#!/bin/bash

echo "🔮 ChatGPT Pro AI Entegrasyonu Kurulumu"
echo "======================================"

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo "📝 .env.local dosyası oluşturuluyor..."
    
    # Get OpenAI API key from user
    echo "🔑 OpenAI API anahtarınızı girin:"
    read -s OPENAI_API_KEY
    
    # Get model preference
    echo "🤖 Hangi modeli kullanmak istiyorsunuz?"
    echo "1) gpt-4 (ChatGPT Pro - Önerilen)"
    echo "2) gpt-3.5-turbo (Daha ucuz)"
    read -p "Seçiminiz (1-2): " MODEL_CHOICE
    
    case $MODEL_CHOICE in
        1)
            MODEL="gpt-4"
            ;;
        2)
            MODEL="gpt-3.5-turbo"
            ;;
        *)
            MODEL="gpt-4"
            echo "Geçersiz seçim, gpt-4 kullanılacak."
            ;;
    esac
    
    # Create .env.local file
    cat > .env.local << EOF
# OpenAI API Configuration
VITE_OPENAI_API_KEY=$OPENAI_API_KEY
VITE_OPENAI_MODEL=$MODEL

# Other AI Services (Optional)
VITE_ANTHROPIC_API_KEY=
VITE_GOOGLE_AI_API_KEY=

# Backend API (if needed)
VITE_API_BASE_URL=http://localhost:3000/api
EOF
    
    echo "✅ .env.local dosyası oluşturuldu!"
    echo "🚀 Şimdi uygulamayı başlatabilirsiniz: npm run dev"
else
    echo "⚠️  .env.local dosyası zaten mevcut."
    echo "📝 Mevcut ayarlar:"
    grep "VITE_OPENAI" .env.local || echo "OpenAI ayarları bulunamadı."
fi

echo ""
echo "🎉 Kurulum tamamlandı!"
echo "💡 AI entegrasyonu için detaylı bilgi: AI_INTEGRATION.md"















