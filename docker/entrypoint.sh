#!/bin/bash
set -e

echo "🚀 Starting Anny Feedback application setup..."

cd /var/www/html

# Never use Vite dev server URLs when a production manifest should be used
rm -f public/hot

# Create required Laravel directories
mkdir -p storage/app/public
mkdir -p storage/framework/{cache/data,sessions,testing,views}
mkdir -p storage/logs
mkdir -p bootstrap/cache

# Set permissions
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache

# Install PHP dependencies
if [ ! -f "vendor/autoload.php" ]; then
    echo "📦 Installing Composer dependencies..."
    composer install --no-interaction --prefer-dist --optimize-autoloader
fi

# Generate app key if not set
if ! grep -q "^APP_KEY=base64:" .env 2>/dev/null; then
    echo "🔑 Generating application key..."
    cp .env.example .env 2>/dev/null || true
    php artisan key:generate --force
fi

# Wait for MySQL and run migrations
echo "🗄️  Running database migrations..."
php artisan migrate --force 2>/dev/null || {
    echo "⏳ Waiting for MySQL..."
    sleep 10
    php artisan migrate --force
}

# Front-end: reproducible install + production build → public/build (manifest)
if [ -f package-lock.json ]; then
    echo "📦 Installing Node dependencies (npm ci)..."
    npm ci
else
    echo "📦 Installing Node dependencies (npm install)..."
    npm install
fi

echo "🏗️  Building front-end assets (vite build)..."
npm run build

echo "✅ Setup complete! Starting services..."

# Execute CMD (supervisord)
exec "$@"
