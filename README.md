# КТ 4. Итоговый DevOps-проект

В проекте работают Node.js, GitHub Actions, GHCR, Docker Compose, Prometheus, Grafana и Ansible.

## Запуск стека

```sh
docker compose up -d
curl -fsS http://127.0.0.1:3000/
curl -fsS http://127.0.0.1:3000/health
curl -fsS http://127.0.0.1:3000/metrics | grep -E '^(http_requests_total|process_resident_memory_bytes)'
```

[Prometheus Targets](http://127.0.0.1:9090/targets) показывает готовность цели `app`. Из контейнера Prometheus приложение доступно по `app:3000`. Grafana обращается к `http://prometheus:9090` по внутренней сети Compose. Дашборд [DevOps Final](http://127.0.0.1:3001/d/devops-final-app) создаётся из JSON при запуске. Для локальной учебной демонстрации начальный вход в Grafana — `admin/admin`. Переменная `GRAFANA_ADMIN_PASSWORD` задаёт начальный пароль при создании нового хранилища. Порты всех трёх сервисов привязаны к loopback.

Дашборд показывает нагрузку через `rate(http_requests_total[5m])` и резидентную память через `process_resident_memory_bytes`. Для счётчика нужны два или больше scrape. После запуска отправьте несколько запросов и дождитесь двух интервалов по 15 секунд.

## Проверки и публикация

```sh
npm ci
npm run lint
npm test
```

На PR в `main` и `develop` выполняются `lint → test`. Job `test` проверяет три HTTP-маршрута и подключение к отдельной PostgreSQL. После слияния в `main` добавляется `build-and-push`. Он публикует образ в `ghcr.io/rovn00/devops-final` с тегом `latest` и полным SHA.

## Автоматизированное развёртывание

На Ubuntu 24.04 запустите команды из корня репозитория. Пользователю нужны права sudo.

```sh
ansible-playbook -i localhost, deploy.yml
ansible-playbook -i localhost, deploy.yml
```

Плейбук проверяет наличие Docker и Compose v2, при необходимости устанавливает их, копирует файлы в `/opt/devops-final`, выполняет `docker compose up -d` и проверяет `/health`. При изменении исходников пересобирает приложение. При изменении конфигурации пересоздаёт работающие контейнеры, чтобы они получили обновлённые файлы. При повторном запуске без изменений ожидается `changed=0`.
