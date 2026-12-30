# Camilo ElectricPro RIC

Aplicación web y Android de apoyo al diseño, cálculo y documentación de instalaciones eléctricas en Chile.

> **Estado del proyecto:** en desarrollo y validación. La compilación de la APK y las pruebas automatizadas de cálculos no sustituyen las pruebas funcionales en dispositivos ni la revisión técnica de cada instalación. Los resultados deben contrastarse con los antecedentes del proyecto y los pliegos RIC oficiales vigentes.

## Funcionalidades incluidas

- Gestión de proyectos eléctricos.
- Registro y organización de instalaciones.
- Diseño asistido de tableros.
- Biblioteca de cálculos eléctricos.
- Editor básico de planos y digitalización de imágenes.
- Listas de materiales.
- Consulta de referencias RIC.
- Biblioteca de motores y automatismos.
- Exportación y respaldo de información.
- Aplicación web instalable (PWA) y empaquetado Android mediante Capacitor.

La disponibilidad y el alcance efectivo de cada módulo deben comprobarse en la versión desplegada.

## Requisitos

- Node.js 22 o compatible con las dependencias fijadas.
- npm.
- Para generar Android localmente: Java 21 y Android SDK.

## Desarrollo y pruebas

Instalar dependencias:

```bash
npm ci
```

Ejecutar pruebas automatizadas:

```bash
npm test
```

La aplicación es estática. Puede servirse la raíz del repositorio mediante cualquier servidor HTTP local; para probar PWA y service worker no debe abrirse directamente como archivo `file://`.

## Compilación Android

La integración continua ejecuta la instalación reproducible, auditoría de dependencias, pruebas unitarias y compilación de depuración:

```bash
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

El paso `npx cap add android` se utiliza una sola vez al crear el proyecto Android. La automatización de GitHub Actions prepara un proyecto Android limpio en cada ejecución y publica la APK como artefacto.

## Validación técnica pendiente

Antes de considerar el producto apto para uso comercial deben completarse, como mínimo:

- Pruebas funcionales de todos los módulos en navegador y Android.
- Verificación de persistencia, recuperación, importación y exportación de proyectos.
- Pruebas de precisión y casos límite para cálculos eléctricos.
- Revisión de cada regla normativa contra documentos oficiales SEC vigentes.
- Pruebas de planos, impresión y exportaciones en distintos dispositivos.
- Revisión de accesibilidad, rendimiento, seguridad y recuperación ante errores.

## Normativa

La referencia oficial para la normativa eléctrica chilena es la Superintendencia de Electricidad y Combustibles (SEC): https://www.sec.cl/

No se debe interpretar la presencia de una referencia RIC en la aplicación como certificación de cumplimiento de una instalación.
