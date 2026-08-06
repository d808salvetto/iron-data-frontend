# Deploy guide — IRON & DATA Frontend

Este documento explica cómo desplegar el frontend (Next.js) a Vercel y el Studio (Sanity) al hosting nativo de Sanity.

---

## 0. Resumen de qué deploya dónde

| Componente | Hosting | Comando |
|---|---|---|
| Frontend (Next.js 16) | Vercel | Importar repo y configurar Root Directory = `frontend` |
| Studio (Sanity v6) | Sanity hosting (`<proyecto>.sanity.studio`) | `cd studio && pnpm deploy` |

---

## 1. Pre-requisitos

- Repo de GitHub con el código pusheado.
- Cuenta en [vercel.com](https://vercel.com).
- Cuenta en [sanity.io/manage](https://www.sanity.io/manage) con acceso al proyecto `i7svrtm7`.
- Token de Vercel CLI (opcional, si querés deployar desde terminal en vez de desde la UI).

---

## 2. Deploy del Studio a Sanity hosting

Desde tu máquina local:

```bash
cd studio
pnpm deploy
```

Sanity te va a pedir un hostname (ej: `iron-data`). La URL final será `https://iron-data.sanity.studio`. Te logueás con tu cuenta de Sanity y queda deployado.

Anotá la URL del Studio — la vas a necesitar para el paso 5 (CORS).

---

## 3. Deploy del Frontend a Vercel — paso a paso

### 3.1. Crear el proyecto en Vercel

1. Andá a https://vercel.com/new
2. "Import Git Repository" → seleccioná tu repo
3. En **Project Name**: el nombre que quieras (ej: `iron-data-frontend`)
4. En **Root Directory**: clic en "Edit" → elegir `frontend`
5. Framework Preset: Next.js (Vercel lo autodetecta)
6. **Build & Output Settings**:
   - Build Command: `pnpm build` (ya está en `vercel.json`)
   - Install Command: `pnpm install --frozen-lockfile` (ya está en `vercel.json`)
   - Output Directory: dejar default (Next.js lo maneja)
7. **NO tocar** Environment Variables todavía — lo hacemos en el siguiente paso.

### 3.2. Configurar variables de entorno

En Vercel Dashboard → tu proyecto → Settings → Environment Variables:

Agregá las siguientes (Production + Preview + Development):

| Variable | Valor | Notas |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | `i7svrtm7` | ya hardcodeado como fallback, pero bueno ponerlo |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` | |
| `NEXT_PUBLIC_SANITY_API_VERSION` | `2026-02-01` | |
| `SANITY_API_READ_TOKEN` | (ver paso 3.3) | opcional — solo si querés Visual Editing de drafts |
| `SANITY_REVALIDATE_SECRET` | (ver paso 3.4) | requerido si querés webhooks de revalidación |

### 3.3. Token de lectura de Sanity (opcional)

Solo si querés Visual Editing / draft mode en producción:

1. Andá a https://www.sanity.io/manage → tu proyecto → API → Tokens
2. "Add API token" → nombre: `Vercel Read Token`
3. Permissions: **Viewer** (solo lectura)
4. Copiá el token y pegalo en `SANITY_API_READ_TOKEN` en Vercel.

Si no querés Visual Editing, dejá esta variable vacía — el sitio funciona igual con el contenido publicado.

### 3.4. Generar el secret para webhooks

Este secret se usa para que Sanity pueda invalidar el cache de Vercel cuando publicás contenido nuevo.

En tu terminal local:

```bash
openssl rand -hex 32
```

Copiá el output (algo como `a3f9c2...64 chars`) y pegalo en `SANITY_REVALIDATE_SECRET` en Vercel.

### 3.5. Deploy

Volvés a la pestaña "Deploy" y hacés clic en **Deploy**. Vercel va a:
1. Clonar el repo
2. Instalar deps con pnpm
3. Correr `pnpm build`
4. Subir el bundle

Una vez deployado, Vercel te da una URL tipo `https://iron-data-frontend.vercel.app`.

---

## 4. Configurar CORS en Sanity (obligatorio)

El browser del usuario va a hacer requests a Sanity desde el dominio de Vercel. Si Sanity no lo tiene en CORS, las requests fallan.

Desde tu máquina local:

```bash
cd studio
pnpm sanity cors add https://iron-data-frontend.vercel.app
```

Reemplazá la URL por la real que te dio Vercel. Si después agregás dominios custom (ej: `https://irondata.com`), repetí con esa URL.

> **Nota de seguridad:** NO uses la flag `--credentials`. Habilitar credenciales cross-origin permite que el browser envíe cookies a Sanity desde cualquier origen listado, lo que combinado con un eventual XSS en el frontend ampliaría la superficie de ataque. Visual Editing / draft mode funciona sin `--credentials`.

---

## 5. Configurar webhooks de Sanity (opcional pero recomendado)

Sin webhooks, los cambios en Sanity tardan 30–60s en verse (TTL del CDN). Con webhooks, son instantáneos.

### 5.1. Webhook tag-based (recomendado)

1. Andá a https://www.sanity.io/manage → tu proyecto → API → Webhooks → Create
2. Configurá:
   - **Name**: `Vercel Revalidate Tags`
   - **URL**: `https://iron-data-frontend.vercel.app/api/revalidate/tag`
   - **Trigger on**: Create, Update, Delete
   - **Filter**: `_type in ["page", "product", "homePage", "siteSettings", "navigation", "theme", "vertical"]`
   - **Projection** (JSON):
     ```json
     {
       "tags": ["_type", "_type + ':' + slug.current"]
     }
     ```
   - **HTTP method**: POST
   - **API version**: `v2021-10-04`
   - **Secret**: el mismo que `SANITY_REVALIDATE_SECRET` en Vercel
3. Guardá.

### 5.2. Webhook path-based (backup)

Repetí con estos valores:

- **Name**: `Vercel Revalidate Paths`
- **URL**: `https://iron-data-frontend.vercel.app/api/revalidate/path`
- **Filter**: el mismo
- **Projection** (JSON):
  ```json
  {
    "path": "select(
      _type == 'homePage' => '/',
      _type == 'page' => '/' + slug.current,
      _type == 'product' => '/catalogo/' + slug.current,
      '/'
    )"
  }
  ```
- **Secret**: el mismo secret
- **HTTP method**: POST

---

## 6. Verificación post-deploy

### 6.1. Smoke tests

1. Andá a `https://iron-data-frontend.vercel.app/` — debería verse el hero, benefits, stats.
2. Andá a `/catalogo` — deberían verse los 6 planes, con el Trimestral destacado.
3. Andá a `/nosotros` — debería renderizar el Portable Text.
4. Click en un link del header — debería navegar sin recargar.

### 6.2. Probar webhooks

1. Abrí DevTools → Network en una página del sitio.
2. En otra pestaña, andá al Studio y editá algo en `homePage` (ej: el `heroTitle`).
3. Publish.
4. Volvé a la pestaña del sitio, hard refresh (Cmd+Shift+R).
5. Debería verse el cambio en 1–2 segundos. Si tarda más de 5s, el webhook no está configurado bien — revisá:
   - Que el secret coincida entre Sanity webhook y Vercel env var.
   - Que la URL del webhook apunte al dominio correcto.
   - En Vercel → Functions → Logs, debería aparecer `POST /api/revalidate/tag 200`.

### 6.3. Probar imágenes

1. Subí una imagen al `heroImage` de `homePage` en Studio.
2. Publish.
3. La imagen debería aparecer en el hero del sitio después del webhook (o 30–60s sin webhook).

---

## 7. Deploys subsiguientes

Cada vez que pushees a la rama principal del repo, Vercel redeploya automáticamente. Si querés preview branches:

1. Vercel Dashboard → Settings → Git → Production Branch
2. Cada PR o push a otra rama genera un Preview Deploy con URL única.

---

## 8. Troubleshooting

**El sitio no levanta imágenes**: revisá que `https://cdn.sanity.io` esté en `images.remotePatterns` de `frontend/next.config.ts` (ya está).

**Las páginas `[slug]` no se generan**: asegurate de que `generateStaticParams()` en `app/[slug]/page.tsx` esté funcionando. Después del deploy, Vercel → Functions → Logs debería mostrar las queries a Sanity durante el build.

**Webhook devuelve 401**: el secret no coincide. Revisá que `SANITY_REVALIDATE_SECRET` en Vercel sea idéntico al secret del webhook en Sanity.

**Webhook devuelve 500**: en Vercel → Functions → Logs mirá el stack trace. Lo más probable es que falte `SANITY_REVALIDATE_SECRET` en las env vars.

**CORS error en consola del browser**: agregaste el dominio de Vercel a CORS en Sanity (paso 4)?

**Studio no carga después de cambios de schema**: matá el proceso `pnpm dev` del Studio y volvé a arrancarlo. Vite cachea el schema en memoria y no lo refresca solo.
