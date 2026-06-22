<div align="center">

# 🚀 LeadFlow CRM

**Sistema completo de captura, seguimiento y conversión de leads**

[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)

[Demo en vivo](#) · [Reportar un bug](issues) · [Solicitar funcionalidad](issues)

</div>

---

## 📋 Tabla de Contenidos

- [Descripción del Proyecto](#-descripción-del-proyecto)
- [Características](#-características)
- [Arquitectura](#-arquitectura)
- [Tecnologías](#-tecnologías)
- [Instalación Rápida](#-instalación-rápida)
- [Configuración](#-configuración)
- [Uso del Sistema](#-uso-del-sistema)
- [API Reference](#-api-reference)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Variables de Entorno](#-variables-de-entorno)
- [Despliegue en Producción](#-despliegue-en-producción)
- [Contribución](#-contribución)
- [Licencia](#-licencia)

---

## 📌 Descripción del Proyecto

**LeadFlow** es un sistema CRM completo de código abierto, diseñado para capturar prospectos desde una landing page de alta conversión y gestionar todo el pipeline de ventas desde un panel centralizado.

Ideal para:
- 🏢 PyMEs y emprendedores que necesitan un CRM propio sin costos mensuales
- 🧑‍💻 Desarrolladores que quieren una base sólida para sistemas de ventas
- 📊 Equipos de ventas que necesitan visibilidad del funnel en tiempo real

Todo corre en **contenedores Docker** — un solo comando lo levanta en cualquier servidor o máquina local.

---

## ✨ Características

### Landing Page
- ✅ Diseño moderno dark mode de alta conversión
- ✅ Formulario de captura con validación en tiempo real
- ✅ Detección de leads duplicados por email
- ✅ Sección de características con animaciones scroll
- ✅ Visualización del funnel de ventas
- ✅ 100% responsive (mobile, tablet, desktop)

### Panel CRM
- ✅ **Vista Kanban** — arrastra leads entre etapas del pipeline
- ✅ **Vista Lista/Tabla** — filtrado, búsqueda y acciones rápidas
- ✅ **Analytics** — métricas del funnel, fuentes de leads, conversión
- ✅ **Historial de actividades** — notas, llamadas, cambios de etapa
- ✅ **KPIs en tiempo real** — total leads, valor pipeline, tasa de conversión
- ✅ Creación manual de leads desde el CRM

### Técnicas
- ✅ API REST con Express.js
- ✅ Persistencia de datos con JSON (reemplazable por PostgreSQL/MongoDB)
- ✅ Rate limiting y headers de seguridad con Helmet
- ✅ Reverse proxy con Nginx
- ✅ Health checks en todos los servicios
- ✅ Orquestación con Docker Compose

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────┐
│                   Usuario / Navegador                    │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP :80
                         ▼
┌─────────────────────────────────────────────────────────┐
│              Nginx Reverse Proxy (puerto 80)             │
│   /         → Frontend (landing + CRM)                  │
│   /api/*    → Backend API                               │
│   /health   → Health check                              │
└──────────┬──────────────────────┬───────────────────────┘
           │                      │
           ▼                      ▼
┌──────────────────┐   ┌──────────────────────────────┐
│  Frontend        │   │  Backend API                 │
│  Nginx + HTML    │   │  Node.js + Express           │
│  puerto 80       │   │  puerto 3001                 │
└──────────────────┘   └──────────────┬───────────────┘
                                       │
                                       ▼
                           ┌───────────────────────┐
                           │  Datos Persistentes   │
                           │  Docker Volume        │
                           │  leads.json           │
                           └───────────────────────┘
```

---

## 🛠️ Tecnologías

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Frontend | HTML5, CSS3, JavaScript Vanilla | — |
| Backend | Node.js + Express | 20 / 4.18 |
| Proxy | Nginx | Alpine |
| Contenedores | Docker + Docker Compose | 24+ / v2 |
| Persistencia | JSON file (upgradeable) | — |
| Seguridad | Helmet, CORS, Rate Limiting | — |

---

## ⚡ Instalación Rápida

### Prerequisitos

- [Docker](https://docs.docker.com/get-docker/) ≥ 24
- [Docker Compose](https://docs.docker.com/compose/) v2

### Opción A — Script automático

```bash
git clone https://github.com/tu-usuario/leadflow.git
cd leadflow
chmod +x scripts/setup.sh
./scripts/setup.sh
```

### Opción B — Manual

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/leadflow.git
cd leadflow

# 2. Configurar variables de entorno
cp .env.example .env

# 3. Construir y levantar los contenedores
docker compose up -d --build

# 4. Verificar que los servicios están corriendo
docker compose ps
```

### Acceso

| Servicio | URL |
|---------|-----|
| 🌐 Landing Page | http://localhost |
| 📊 Panel CRM | http://localhost → botón "Panel CRM" |
| 🔌 API REST | http://localhost/api/leads |
| ❤️ Health Check | http://localhost/health |

---

## ⚙️ Configuración

### Variables de Entorno

Edita el archivo `.env` en la raíz del proyecto:

```env
# Puerto donde se expone la aplicación
PORT=80

# Entorno de ejecución
NODE_ENV=production

# URL del frontend para CORS
FRONTEND_URL=*
```

### Personalización de la Landing Page

Edita `frontend/index.html` para cambiar:
- **Textos y copy** → busca las secciones `hero`, `features`, `funnel`
- **Colores** → modifica las variables CSS en `:root`
- **URL del API** → cambia `window.API_URL` al inicio del script
- **Logo y nombre** → busca "LeadFlow" en el HTML

---

## 📖 Uso del Sistema

### 1. Captura de Leads (Landing Page)

El formulario de la landing page envía automáticamente los datos al API:

```
Nombre → Email → Teléfono → Empresa → Mensaje
                    ↓
              POST /api/leads
                    ↓
            Nuevo lead en CRM (etapa: "nuevo")
```

### 2. Gestión en el CRM

Accede al panel CRM haciendo clic en **"Panel CRM →"** en la barra de navegación.

#### Vista Kanban
- Visualiza todos los leads organizados por etapa del funnel
- Haz clic en una tarjeta para ver el detalle y cambiar su etapa
- Usa el filtro superior para buscar leads específicos

#### Etapas del Funnel

```
Nuevo → Contactado → Calificado → Propuesta → Negociación
                                                    ↓
                                        Cerrado Ganado / Perdido
```

#### Vista Analítica
- **Leads por etapa** — distribución actual del pipeline
- **Leads por día** — tendencia de captación (últimos 30 días)
- **Fuentes de leads** — de dónde vienen tus prospectos
- **Funnel de conversión** — qué % llega a cada etapa

### 3. Registrar Actividades

En el detalle de cada lead puedes:
- 📝 Agregar notas y observaciones
- 🔄 Cambiar la etapa del funnel
- 💰 Actualizar el valor estimado del negocio
- 📋 Ver el historial completo de cambios

---

## 🔌 API Reference

### Leads

| Método | Endpoint | Descripción |
|--------|---------|-------------|
| `GET` | `/api/leads` | Listar todos los leads |
| `GET` | `/api/leads?search=nombre` | Buscar leads |
| `GET` | `/api/leads?stage=nuevo` | Filtrar por etapa |
| `GET` | `/api/leads/:id` | Obtener lead con historial |
| `POST` | `/api/leads` | Crear nuevo lead |
| `PUT` | `/api/leads/:id` | Actualizar lead |
| `DELETE` | `/api/leads/:id` | Eliminar lead |
| `POST` | `/api/leads/:id/activities` | Agregar actividad |

### Analytics

| Método | Endpoint | Descripción |
|--------|---------|-------------|
| `GET` | `/api/analytics` | Métricas generales del CRM |

### Ejemplos

**Crear un lead:**
```bash
curl -X POST http://localhost/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Juan Pérez",
    "email": "juan@empresa.com",
    "phone": "+51 999 000 000",
    "company": "Mi Empresa SAC",
    "message": "Necesito información sobre sus servicios",
    "source": "landing"
  }'
```

**Mover a siguiente etapa:**
```bash
curl -X PUT http://localhost/api/leads/{id} \
  -H "Content-Type: application/json" \
  -d '{"stage": "contactado"}'
```

**Agregar nota:**
```bash
curl -X POST http://localhost/api/leads/{id}/activities \
  -H "Content-Type: application/json" \
  -d '{"type": "note", "description": "Llamada realizada, agendó demo para el viernes"}'
```

**Obtener analítica:**
```bash
curl http://localhost/api/analytics
```

---

## 📁 Estructura del Proyecto

```
leadflow/
├── 📄 docker-compose.yml       # Orquestación de servicios
├── 📄 .env.example             # Plantilla de variables de entorno
├── 📄 .gitignore
├── 📄 README.md
│
├── 📂 frontend/                # Landing Page + CRM Dashboard
│   ├── 📄 index.html           # Aplicación completa (SPA)
│   ├── 📄 nginx.conf           # Configuración del servidor web
│   └── 📄 Dockerfile
│
├── 📂 backend/                 # API REST
│   ├── 📄 server.js            # Servidor Express + endpoints
│   ├── 📄 package.json
│   ├── 📄 Dockerfile
│   └── 📂 data/                # Generado automáticamente
│       └── 📄 leads.json       # Persistencia de datos
│
├── 📂 nginx/                   # Reverse proxy
│   ├── 📄 nginx.conf
│   └── 📄 Dockerfile
│
└── 📂 scripts/
    └── 📄 setup.sh             # Script de instalación automática
```

---

## 🚀 Despliegue en Producción

### VPS / Servidor Linux (Ubuntu/Debian)

```bash
# Instalar Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Clonar y desplegar
git clone https://github.com/tu-usuario/leadflow.git
cd leadflow
cp .env.example .env
# Editar .env con tus valores de producción
nano .env

# Levantar en producción
docker compose up -d --build

# Ver logs
docker compose logs -f
```

### Con dominio propio (+ SSL)

Para agregar HTTPS con Let's Encrypt, instala Certbot y modifica `nginx/nginx.conf`:

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx

# Obtener certificado
sudo certbot --nginx -d tudominio.com

# Reiniciar nginx
docker compose restart nginx
```

### Comandos de mantenimiento

```bash
# Ver estado de los contenedores
docker compose ps

# Ver logs en tiempo real
docker compose logs -f

# Reiniciar un servicio específico
docker compose restart backend

# Actualizar la aplicación
git pull origin main
docker compose up -d --build

# Backup de datos
docker compose exec backend cat /app/data/leads.json > backup_leads.json

# Detener todo
docker compose down

# Detener y eliminar volúmenes (¡borra datos!)
docker compose down -v
```

---

## 🔧 Desarrollo Local

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/leadflow.git
cd leadflow

# Instalar dependencias del backend
cd backend && npm install && cd ..

# Correr el backend en modo desarrollo
cd backend && npm run dev

# Abrir frontend directamente
open frontend/index.html
# o con live-server
npx live-server frontend/
```

Para que el frontend apunte al backend local, agrega al inicio del `<script>` en `frontend/index.html`:
```javascript
window.API_URL = 'http://localhost:3001';
```

---

## 🗺️ Roadmap

- [ ] 🔐 Autenticación de usuarios (JWT)
- [ ] 📧 Notificaciones por email al capturar un lead
- [ ] 🗄️ Soporte para PostgreSQL / MongoDB
- [ ] 📤 Exportar leads a CSV / Excel
- [ ] 📱 PWA (Progressive Web App)
- [ ] 🔗 Webhooks para integración con Zapier / Make
- [ ] 📅 Calendario de seguimiento con recordatorios
- [ ] 👥 Multi-usuario con roles y permisos

---

## 🤝 Contribución

¡Las contribuciones son bienvenidas! Por favor:

1. Haz un **Fork** del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Haz commit de tus cambios (`git commit -m 'Add: nueva funcionalidad'`)
4. Haz push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un **Pull Request**

---

## 📄 Licencia

Distribuido bajo la licencia MIT. Ver [`LICENSE`](LICENSE) para más información.

---

<div align="center">

**LeadFlow** — Construido con ❤️ para equipos de ventas

[⬆ Volver al inicio](#-leadflow-crm)

</div>
