# PMS

## Требования

- Docker
- Docker Compose

## Установка и запуск

1. Клонируйте репозиторий:
   ```
   git clone <url-вашего-репозитория>
   cd <название-вашего-проекта>
   ```

2. Скопируйте файл `.env.example` в `.env`:
   ```
   cp .env.example .env
   ```

3. Настройте переменные окружения в файле `.env`. Убедитесь, что настройки базы данных соответствуют значениям в `docker-compose.yml`:
   ```
   DB_CONNECTION=pgsql
   DB_HOST=db
   DB_PORT=5432
   DB_DATABASE=laravel
   DB_USERNAME=laravel_user
   DB_PASSWORD=secret_password
   ```

4. Запустите контейнеры Docker:
   ```
   docker-compose up -d
   ```

5. Войдите в контейнер приложения:
   ```
   docker-compose exec php bash
   ```

6. Установите зависимости Composer:
   ```
   composer install
   ```

7. Сгенерируйте ключ приложения:
   ```
   php artisan key:generate
   ```

8. Запустите миграции и заполните базу данных начальными данными:
   ```
   php artisan migrate --seed
   ```

9. Выйдите из контейнера:
   ```
   exit
   ```

## Использование

После установки и запуска, приложение будет доступно по адресу `http://localhost:{APP_DOCKER_HOST_PORT}` (см. порт в .env).

GraphQL Playground будет доступен по адресу `http://localhost:{APP_DOCKER_HOST_PORT}/graphiql` (см. порт в .env).

## Разработка

Для внесения изменений в код, просто редактируйте файлы на вашей локальной машине. Docker автоматически синхронизирует изменения с контейнером.

## Остановка проекта

Чтобы остановить и удалить контейнеры, сети и тома, выполните:
```
docker-compose down -v
```
