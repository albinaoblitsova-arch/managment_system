FROM php:8.3-fpm

# Установка Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Установка зависимостей
RUN apt-get update && apt-get install -y \
    git \
    libpq-dev \
    libzip-dev \
    zip \
    unzip \
    libonig-dev \
    libicu-dev

# Установка расширений PHP
RUN docker-php-ext-install pdo pdo_pgsql zip intl

# Create unprivileged user
RUN groupadd appuser \
    && useradd -m -g appuser -s /bin/bash appuser
USER appuser:appuser
COPY --chown=appuser:appuser docker/.bashrc /home/appuser/

# Allow Composer to use all available RAM while installing packages
ENV COMPOSER_MEMORY_LIMIT="-1"

WORKDIR /var/www/

CMD ["php-fpm"]
