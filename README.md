# AndroOS

SO en modo kiosco para PC de 64 bits (amd64, no ARM).

## Dónde va cada archivo

Las rutas parten de la raíz del repositorio. Respeta nombres y mayúsculas.

| Ruta en el repositorio | Para qué sirve |
|---|---|
| `README.md` | Esta guía |
| `build.sh` | Construye la ISO |
| `.github/workflows/build-iso.yml` | Compila en GitHub Actions |
| `overlay/opt/androos/ui/index.html` | Estructura de la interfaz |
| `overlay/opt/androos/ui/styles.css` | Diseño y animaciones |
| `overlay/opt/androos/ui/app.js` | Funciones y apps |
| `overlay/usr/local/bin/androos-session` | Abre la interfaz a pantalla completa |
| `overlay/usr/local/bin/androos-api` | Batería, red, volumen y apagado |
| `overlay/usr/local/bin/androos-waydroid` | Instalador opcional de apps Android |
| `overlay/etc/systemd/system/androos-kiosk.service` | Arranca la interfaz al encender |
| `overlay/etc/systemd/system/androos-api.service` | Arranca los servicios del sistema |

Los archivos `androos-session`, `androos-api` y `androos-waydroid` no llevan extensión.
La carpeta `salida/` se crea sola al compilar.
Todo lo que está en `overlay/` se copia a la misma ruta dentro del sistema.

## Cómo subirlo

Con git, dentro de la carpeta `androos`:

    git init -b main && git add . && git commit -m "AndroOS 0.1"
    git remote add origin URL_DE_TU_REPO && git push -u origin main

Desde la web: en el repositorio usa **Add file > Create new file**, escribe la ruta
completa como nombre (por ejemplo `.github/workflows/build-iso.yml`; cada `/` crea
una carpeta), pega el contenido y confirma. Repite con cada archivo.

## Cómo compilar

1. Abre la pestaña **Actions** y entra en **Compilar AndroOS**.
2. Si no empezó sola, pulsa **Run workflow**.
3. Al terminar, descarga el artefacto `androos-amd64` (ISO y `.sha256`).

## Cómo probar

Usa VirtualBox o QEMU con 2 GB de RAM como mínimo y Secure Boot desactivado.
Consola de administración: Ctrl+Alt+F2, usuario `androos`, clave `androos`.
Cambia esa clave antes de compartir la ISO.

## Archivos nuevos de la versión 0.2

- `boot/splash.png`: fondo del menú de arranque.
- `overlay/usr/share/plymouth/themes/androos/`: animación de arranque.
- `overlay/opt/androos/ui/`: `boot.js`, `boot.css`, `icons.js`, `extra.js` y la carpeta `wall/`.
- `overlay/usr/local/bin/androos-apk`: instalador de APK (experimental).
