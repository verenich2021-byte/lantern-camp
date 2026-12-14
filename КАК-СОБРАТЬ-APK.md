# Лагерь Фонарей — сборка APK

1. Создай на github.com новый репозиторий (можно приватный).
2. Залей в него ВСЁ содержимое этой папки, включая скрытую папку `.github`.
   - Через сайт: Add file → Upload files → перетащи файлы и папки.
   - Если `.github` не загрузилась: Add file → Create new file, в имени файла напиши
     `.github/workflows/build-apk.yml` и вставь текст из `build-apk.yml.txt`.
3. Открой вкладку Actions. Сборка запустится сама (или нажми Build APK → Run workflow).
4. Через 3–6 минут открой завершённый запуск, внизу в разделе Artifacts скачай `lantern-camp-apk`.
5. Распакуй скачанный ZIP, перекинь `app-debug.apk` на телефон и установи
   (разреши установку из неизвестных источников).

Игра лежит в `app/src/main/assets/www/`. Чтобы обновить игру, замени файлы там и залей снова.
Название приложения: `app/src/main/res/values/strings.xml`. Иконка: `app/src/main/res/mipmap-*/ic_launcher.png`.
