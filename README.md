# Александр & Вероника — свадебное приглашение

Статический сайт-приглашение на **20 марта 2027**.

## Локальный просмотр

Откройте `index.html` в браузере или поднимите простой сервер:

```bash
python3 -m http.server 8080
```

## Публикация на GitHub Pages (`Rtchapae/wedding`)

Репозиторий должен быть создан и запушен **аккаунтом Rtchapae** (не с других устройств/аккаунтов).

1. Создайте пустой репозиторий `https://github.com/Rtchapae/wedding`
2. С этой папки (уже под аккаунтом Rtchapae):

```bash
git remote add origin git@github.com:Rtchapae/wedding.git
git add -A
git commit -m "Add wedding invitation site"
git branch -M main
git push -u origin main
```

3. В репозитории: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / root**
4. Сайт будет доступен по адресу: `https://rtchapae.github.io/wedding/`
