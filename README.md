# Grand Line Tattoo Studio 🏴‍☠️✨

Aplicación web moderna, dinámica e interactiva inspirada en **One Piece** para **Grand Line Tattoo Studio** (`@grandline.tattoo` · WhatsApp `785 688 1665`).

## ✨ Características Principales

1. **Carteles WANTED Dinámicos con Recompensa Ligada a Seguidores (`#tripulacion`)**
   - Cada artista/perforador cuenta con un cartel estilo **WANTED · DEAD OR ALIVE** interactivo con efecto 3D y textura de pergamino.
   - La recompensa en Berries (`฿`) se calcula y anima dinámicamente con base en sus seguidores en Instagram (por defecto `1 seguidor = ฿10,000`, logrando exactamente `฿21,000,000-` para Gabriel Zamora y `฿20,200,000-` para Karla Alarcón).
   - Incluye botón rápido de `+ Seguir`, **Pulso en Vivo**, **Sincronización IG** (`/api/bounty-sync`) y el **Panel del Capitán** para editar seguidores, multiplicador o reclutar nuevos tripulantes.
   - Al tocar cualquier cartel se abre su **Expediente Completo** con biografía, nivel de Haki, portafolio, redes sociales, botón de agenda por WhatsApp y alternador para ver los posters originales del estudio.

2. **Probador de Tatuajes con IA — "Espejo del Nuevo Mundo" (`#probador-ia`)**
   - Permite tomar foto en vivo con cámara (frontal o trasera), subir cualquier foto de tu piel o usar los modelos demo (antebrazo / hombro).
   - Arrastra el tatuaje directamente sobre tu piel y ajusta tamaño, rotación, curvatura 3D, opacidad, espejo y acabado (**Tinta Curada**, **Blackwork Fresco**, **Transfer Morado / Stencil**, **Tinta Haki Roja**).
   - Comparador deslizante **Antes / Después**, descarga de preview en alta calidad PNG y botón directo para cotizar por WhatsApp.
   - Listo para conectar con **Google Gemini AI** (`/api/ai-tattoo`) para renderizado fotorrealista sobre piel y creación de nuevos diseños por texto.

3. **Creador de tu Propio Cartel WANTED (`#crea-tu-wanted`)**
   - Los visitantes pueden tomarse una selfie o subir su foto, elegir su nombre pirata, ingresar sus seguidores de Instagram para calcular su recompensa y descargar un PNG en alta resolución para compartir en Instagram Stories etiquetando a `@grandline.tattoo`.

4. **Quiz Interactivo "Brújula Log Pose" (`#log-pose`)**
   - Brújula animada que recomienda tu Fruta del Diablo de tinta, te empareja con el artista ideal de la tripulación y te lleva directo a probar su flash en el Probador IA.

5. **Cotizador del Tesoro y Contacto (`#cotizador`)**
   - Calculador interactivo de tatuajes y perforaciones con estimado en MXN, equivalente en Berries y envío directo prellenado por WhatsApp (`785 688 1665`).

## 🚀 Cómo ejecutarlo localmente

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## 🔑 Configuración Opcional (Gemini AI e Instagram Real)

Copia `.env.example` a `.env.local`:

```bash
cp .env.example .env.local
```

- **`GEMINI_API_KEY`**: Activa renderizado fotorrealista IA y generación de flashes nuevos desde `/api/ai-tattoo` (también puedes pegar tu clave temporalmente en la interfaz).
- **`INSTAGRAM_ACCESS_TOKEN` + `INSTAGRAM_IG_USER_IDS`**: Conecta el conteo real de seguidores de cuentas Business/Creator mediante Meta Instagram Graph API en `/api/bounty-sync`.

## 🛠 Cómo personalizar artistas, redes y catálogo

Todo el contenido del estudio vive en un solo archivo limpio y tipado:
- `src/data/studio.ts`
