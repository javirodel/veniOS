# Catholic OS

<div align="center">

**Devocionario digital y aplicación web progresiva (PWA) minimalista, privada y sin distracciones para el rezo del Santo Rosario, la Secuencia de Pentecostés y las Letanías de la Humildad.**

[![Abrir App](https://img.shields.io/badge/Abrir_Aplicación-javirodel.github.io%2FCatholic__os-b89c6f?style=for-the-badge)](https://javirodel.github.io/Catholic_os/)

[![React](https://img.shields.io/badge/React-19-blue.svg?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-blue.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF.svg?logo=vite&logoColor=white)](https://vite.dev/)
[![PWA](https://img.shields.io/badge/PWA-Offline--Ready-success.svg)](https://web.dev/progressive-web-apps/)
[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-orange.svg)](LICENSE)

</div>

---

## 📖 ¿Qué es Catholic OS?

**Catholic OS** es una aplicación web interactiva concebida como un devocionario editorial de bolsillo para rezar y meditar el **Santo Rosario**, la **Secuencia de Pentecostés** (*Veni, Sancte Spiritus*) y las **Letanías de la Humildad** del Cardenal Rafael Merry del Val.

Muchas aplicaciones religiosas actuales están sobrecargadas de menús, notificaciones, cuentas de usuario, anuncios o pantallas brillantes que rompen el recogimiento. **Catholic OS** nace con la filosofía opuesta:

- **Silencio visual:** estética sobria y tipográfica, en **Negro Puro OLED (`#000000`)** por defecto para rezar de noche o en una iglesia en penumbra sin deslumbrar (con selector de **Modo Claro** para lectura a plena luz).
- **Cero fricción:** abres la página (o la app instalada en tu móvil) y ya tienes cargado el día de hoy con los misterios correspondientes listos para empezar.
- **100 % privada y sin conexión (Offline):** funciona íntegramente en tu dispositivo, sin servidores externos, sin cuentas, sin cookies y sin conexión a internet una vez abierta por primera vez.

👉 **Puedes usarla directamente aquí:** [**https://javirodel.github.io/Catholic_os/**](https://javirodel.github.io/Catholic_os/)

---

## 🙏 ¿Cómo funciona?

1. **Selección automática de los misterios del día:**
   Al abrir la aplicación, detecta automáticamente el día de la semana según tu zona horaria local y presenta los misterios correspondientes:
   - **Lunes y Sábados:** Misterios Gozosos.
   - **Martes y Viernes:** Misterios Dolorosos.
   - **Miércoles y Domingos:** Misterios Gloriosos.
   - **Jueves:** Misterios Luminosos.

2. **Guía completa de principio a fin:**
   - **Oraciones iniciales:** Señal de la Cruz, Credo de los Apóstoles, Padrenuestro, tres Avemarías y Gloria.
   - **Los cinco misterios del día:** cada misterio incluye su **cita bíblica**, una **breve meditación espiritual**, una **pregunta personal de interiorización** y un desplegable (*«Ver oraciones ↓»*) por si deseas consultar el texto completo del Padrenuestro, Avemaría, Gloria y la Oración de Fátima.
   - **Oraciones finales:** Salve, Oración final del Rosario y Señal de la Cruz.

3. **Acompañamiento suave y guardado automático del progreso:**
   - A medida que avanzas leyendo (haciendo *scroll*) o tocando cualquier bloque, la tarjeta activa se ilumina sutilmente para que nunca pierdas el hilo de por qué misterio u oración vas.
   - Si cierras la aplicación a mitad del Rosario y vuelves a abrirla más tarde ese mismo día, retoma automáticamente el paso en el que te quedaste. Al cambiar de día, el progreso anterior se limpia solo.

4. **Instalable como aplicación nativa (PWA):**
   - **En iOS (Safari):** pulsa el botón *Compartir* → *«Añadir a pantalla de inicio»*.
   - **En Android (Chrome) / Escritorio:** pulsa *«Instalar aplicación»* o *«Añadir a pantalla de inicio»* en el menú del navegador.

---

## 🔒 Privacidad y Seguridad

- **Cero telemetría ni analíticas:** no recopila datos personales, métricas de uso ni estadísticas de navegación.
- **Sin cuentas ni registro:** no pide correo electrónico, contraseñas ni permisos del dispositivo.
- **100 % local:** el cálculo del día litúrgico, la preferencia de tema (`catholic-os:theme`) y el paso actual del día (`catholic-os:rosario:YYYY-MM-DD`) se guardan únicamente en el `localStorage` de tu navegador.

---

## 🛠️ Stack y Arquitectura

El proyecto sigue estrictamente el principio **KISS (*Keep It Simple, Stupid*)**: sin dependencias innecesarias, sin librerías de estado pesadas y con una arquitectura ligera en `src/`.

| Componente | Tecnología |
| :--- | :--- |
| **Interfaz UI** | [React 19](https://react.dev/) |
| **Lenguaje** | [TypeScript 7](https://www.typescriptlang.org/) (modo `strict`) |
| **Estilos** | [Tailwind CSS v4](https://tailwindcss.com/) |
| **Empaquetador** | [Vite 8](https://vite.dev/) |
| **Soporte Offline (PWA)** | [Vite Plugin PWA](https://vite-pwa-org.netlify.app/) (Workbox) |

### 📂 Estructura del Repositorio

```text
catholic_os/
├── docs/             # Build de producción precompilada (servida por GitHub Pages)
├── public/           # Iconos PWA, favicon SVG y .nojekyll
├── src/
│   ├── App.tsx       # Interfaz principal, selector de oraciones y tema, seguimiento del rezo
│   ├── devotions.ts  # Catálogo de oraciones: Secuencia de Pentecostés y Letanías de la Humildad
│   ├── index.css     # Variables de tema (Negro Puro OLED / Modo Claro) y tipografía
│   ├── main.tsx      # Punto de entrada de React y registro del Service Worker
│   └── rosary.ts     # Textos litúrgicos del Rosario (oraciones, misterios) y cálculo del día
├── index.html        # Plantilla HTML con metadatos PWA y carga de tema sin parpadeos (FOUC)
├── LICENSE           # Licencia GNU General Public License v3.0 (GPL-3.0)
├── package.json      # Scripts y dependencias del proyecto
├── tsconfig.json     # Configuración estricta de TypeScript
└── vite.config.ts    # Configuración de Vite, Tailwind CSS y manifiesto/caché PWA
```

---

## 🚀 Desarrollo Local

### Requisitos previos

- [Node.js](https://nodejs.org/) `>= 20.19`
- `npm`

### Comandos

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/javirodel/Catholic_os.git
   cd Catholic_os
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. **Verificar tipos y compilar para producción:**
   ```bash
   npm run build
   ```
   *(Genera y actualiza la compilación estática optimizada dentro de la carpeta `docs/`).*

5. **Previsualizar la compilación de producción:**
   ```bash
   npm run preview
   ```

---

## 📄 Licencia

Este proyecto es software libre distribuido bajo la licencia **GNU General Public License v3.0 (GPL-3.0)**. Consulta el archivo [LICENSE](LICENSE) para más detalles.

<div align="center">
<sub>A.M.D.G.</sub>
</div>
