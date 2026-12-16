# 🌐 CodeNet FTTH — Sistema de Gestión, Control de Materiales y Liquidación de Órdenes de Trabajo

> 🚀 **Aplicación en Vivo (Producción):** **[https://codenet-ftth-frontend.vercel.app](https://codenet-ftth-frontend.vercel.app)**  
> *(Desplegada en Vercel + Render + PostgreSQL Serverless en Neon)*

**CodeNet FTTH** es una plataforma web responsiva diseñada para empresas contratistas de telecomunicaciones y despliegue de redes de fibra óptica (**FTTH**). Centraliza el registro operativo de Órdenes de Trabajo (OT), el inventario físico de equipos y materiales consumidos en campo, y el cálculo automatizado de liquidaciones económicas para técnicos y administradores.

- **Autor:** Cristhian Ernesto Paye Luna
- **Área:** Redes y Telecomunicaciones / Desarrollo de Software Empresarial
- **Arquitectura:** Full-Stack TypeScript (React 19 + NestJS + PostgreSQL) con despliegue en Nube, Docker y Kubernetes

---

## 📌 1. Problemática y Solución Implementada

### Problemática Operativa en Contratistas de Telecomunicaciones
En el sector de instalaciones y mantenimiento de fibra óptica, las empresas contratistas operan bajo un esquema de **pago por producción (orden ejecutada)** con técnicos de campo. De forma manual, la operación diaria presenta tres cuellos de botella:

1. **Registro disperso:** Los técnicos anotan solicitudes, datos de clientes, series de equipos y materiales utilizados en cuadernos físicos u hojas de cálculo separadas.
2. **Errores en la liquidación mensual:** El cálculo de haberes según el tipo de intervención (instalaciones nuevas, adiciones de decodificadores o atención de reclamos) y la conversión de moneda (Bs / USD) consumen tiempo administrativo y generan diferencias en los pagos.
3. **Poca trazabilidad de inventario y conformidad:** Dificultad para auditar cuántos metros de cable drop, tensores, grampas o equipos terminales (ONT / STB) fueron consumidos por cada técnico frente al material asignado en almacén.

### Solución CodeNet FTTH
CodeNet FTTH digitaliza el ciclo operativo y financiero de cada orden de trabajo:

- **Gestión Integral de Órdenes de Trabajo (OT):** Registro, filtrado por período (año/mes), control de estados operativos (*Hoy Día*, *Rezagados*, *Trabajos Futuros*, *Finalizado*) y activación de LOID.
- **Liquidación Económica Automatizada:** Cálculo inmediato de ingresos por técnico según el tarifario configurable y el tipo de cambio individual (Bs/USD):
  - *Instalación Nueva FTTH (Router ONT)*
  - *Instalación Nueva + Adición STB (Decodificador Android TV)*
  - *Solo Adición de Equipo STB*
  - *Falla / Reclamo Técnico*
- **Sumatoria Automática de Materiales e Inventario:** Totalización automática del consumo mensual (cable drop, cable canal, tensores, precintos, grampas, cinta de acero y equipos) con registro de series y firma táctil de conformidad del cliente desde dispositivos móviles.
- **Analítica Visual Adaptativa:** Panel ejecutivo y vista estadística con **gráfico interactivo de pastel (Donut/Pie Chart)** en SVG con paleta adaptativa para **Modo Oscuro** y **Modo Claro**, además de distribución mensual de órdenes.
- **Reportes Oficiales Exportables:** Generación en un clic de la **Planilla de Liquidación en PDF** (`jsPDF` + `jspdf-autotable`) y exportación de datos en **CSV/Excel**.

---

## 🛠️ 2. Stack Tecnológico y Arquitectura

| Capa | Tecnologías | Descripción |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Framer Motion | SPA responsiva con diseño *Glassmorphism*, soporte dual Modo Oscuro / Claro, firma táctil en pantalla y gráficos SVG nativos. |
| **Backend** | NestJS, TypeScript, TypeORM, `class-validator` | API REST modular con validación estricta de DTOs mediante `ValidationPipe` global y manejo estructurado de excepciones. |
| **Base de Datos** | PostgreSQL (Neon en producción / Docker en local) | Persistencia relacional con eliminación lógica (`isActive`), auditoría de accesos y manejo de claves foráneas. |
| **Seguridad y Correo** | JWT, `bcrypt`, `node:dns/promises`, API REST Brevo | Autenticación por roles (`ADMIN`, `TECNICO`), CAPTCHA matemático con TTL, bloqueo por fuerza bruta y envío real de PIN por correo HTTPS. |
| **Documentación API** | Swagger / OpenAPI (`@nestjs/swagger`) | Interfaz interactiva disponible en `/api/docs` con soporte de autenticación Bearer JWT. |
| **Infraestructura** | Docker, Docker Compose, Kubernetes (`k8s/`), Vercel, Render | Contenerización multietapa con Nginx, orquestación declarativa en Kubernetes y despliegue en la nube. |

---

## 🔐 3. Seguridad, Roles y Funcionalidades Clave

- **Control de Acceso Basado en Roles (RBAC):**
  - `ADMIN`: Administración total de usuarios, roles, tarifario, auditoría de logs y operaciones globales del sistema.
  - `TECNICO`: Gestión de sus propias órdenes de trabajo, consumo de materiales, estadísticas personales y descarga de su planilla de liquidación.
- **Autenticación con CAPTCHA Dinámico:** Desafío matemático generado en el backend con vigencia controlada (TTL de 10 minutos), validación de un solo uso y renovación automática en el cliente para evitar operaciones vencidas o saltos visuales al recargar.
- **Protección contra Fuerza Bruta:** Bloqueo temporal automático de **15 minutos** tras 3 intentos fallidos consecutivos de inicio de sesión, con temporizador regresivo en pantalla.
- **Registro Verificado y Recuperación Real por Correo (Brevo API):**
  - Validación de formato de correo electrónico (`@IsEmail()`) y verificación de registros **MX del dominio** (`resolveMx`) al crear una cuenta para impedir correos falsos o inexistentes.
  - Recuperación de contraseña en 2 pasos enviando un **PIN numérico de 6 dígitos** (con expiración de 15 minutos) directamente a la bandeja de entrada del usuario mediante la API HTTPS de Brevo, acompañado de un medidor visual de fortaleza de contraseña encriptada con `bcrypt`.
- **Auditoría de Accesos (`AccessLog`):** Registro histórico de eventos de seguridad (*Ingreso*, *Salida*, *Intento Fallido*, *Bloqueo*) almacenando usuario, dirección IP, navegador (*User-Agent*) y fecha/hora.
- **CRUD con Eliminación Lógica:** Desactivación segura (`isActive: false`) y restauración en un clic para órdenes de trabajo, materiales, equipos, tarifas y usuarios.

---

## ⚙️ 4. Variables de Entorno (Configuración Local)

Si descargas o clonas este repositorio para ejecutarlo en tu equipo, debes crear tus propios archivos `.env` dentro de `backend/` y `frontend/` y conectar tu propia instancia de PostgreSQL (las credenciales de producción no están incluidas en el repositorio por seguridad).

### Backend (`backend/.env`)
```env
PORT=3000
NODE_ENV=development

# Base de Datos PostgreSQL propia (Docker local en 5433 o instancia propia en Neon)
DB_HOST=localhost
DB_PORT=5433
DB_USER=postgres
DB_PASSWORD=tu_password_postgres
DB_NAME=codenet_db
DB_SSL=false

# Seguridad JWT
JWT_SECRET=tu_clave_secreta_jwt_segura

# Servicio de Correo Transaccional (API REST de Brevo)
BREVO_API_KEY=xkeysib-tu-api-key-de-brevo
MAIL_FROM_EMAIL=tu-correo-verificado@gmail.com
MAIL_FROM_NAME=CodeNet FTTH
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:3000
```

---

## 🚀 5. Cómo Activar el Proyecto en Local (Paso a Paso)

### Requisitos previos
- **Node.js 20+** y **npm** instalados.
- **Docker Desktop** (para levantar PostgreSQL local o ejecutar los contenedores completos).
- Dos terminales abiertas (PowerShell, CMD o la terminal integrada de VS Code).

---

### Opción A: Activación Manual en Desarrollo

El **backend** y el **frontend** deben ejecutarse **al mismo tiempo en dos terminales separadas**.

#### Paso 1 — Activar tu Base de Datos PostgreSQL
Inicia el contenedor local de PostgreSQL en el puerto `5433` (si aún no existe, créalo con `docker run --name codenet_db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=codenet_db -p 5433:5432 -d postgres:16-alpine`):
```powershell
docker start codenet_db
```

#### Paso 2 — Activar el Backend (NestJS) — *Terminal 1*
```powershell
# 1. Entrar a la carpeta del backend
cd backend

# 2. Instalar dependencias
npm install

# 3. Configurar backend/.env con tus credenciales
# 4. Encender el servidor en modo desarrollo (recarga automática)
npm run start:dev
```
- **URL base de la API:** `http://localhost:3000`
- **Documentación interactiva Swagger:** `http://localhost:3000/api/docs`
- **Para compilar y arrancar en modo producción:**
  ```powershell
  npm run build
  npm run start:prod
  ```
*(Mantén esta Terminal 1 abierta mientras uses el sistema.)*

#### Paso 3 — Activar el Frontend (React + Vite) — *Terminal 2*
Abre una **segunda terminal** en la raíz del proyecto:
```powershell
# 1. Entrar a la carpeta del frontend
cd frontend

# 2. Instalar dependencias
npm install

# 3. Verificar que frontend/.env tenga: VITE_API_URL=http://localhost:3000
# 4. Encender el servidor de desarrollo de Vite
npm run dev
```
- **¿Cómo comprobar que está activo?** Vite mostrará en consola la URL local (`http://localhost:5173`). Ábrela en tu navegador y confirma que carga el inicio de sesión junto con la operación matemática del CAPTCHA.
- **Para compilar y previsualizar el bundle de producción:**
  ```powershell
  npm run build
  npm run preview
  ```

---

### Opción B: Activación Automática con Docker Compose

Con **Docker Desktop** abierto, levanta **PostgreSQL + Backend + Frontend** con un solo comando:

```powershell
# Construir imágenes y levantar los tres servicios en segundo plano
docker compose up -d --build

# Verificar que los contenedores estén activos ("Up")
docker compose ps

# Detener los contenedores sin borrar los datos de PostgreSQL
docker compose down
```
- **Frontend Web:** `http://localhost:5173`
- **Backend API:** `http://localhost:3000`
- **Swagger Docs:** `http://localhost:3000/api/docs`

---

## ☸️ 6. Orquestación en Kubernetes (`k8s/`)

El directorio `k8s/` contiene los manifiestos declarativos para desplegar el sistema en un clúster local (**Docker Desktop `kubeadm`** / **Minikube**) o en la nube (**AKS / EKS / GKE**) dentro del namespace aislado `codenet`:

- `00-namespace.yaml`: Crea el namespace dedicado `codenet`.
- `01-configmap-secrets.yaml`: Separa la configuración general (`ConfigMap`) de las credenciales sensibles (`Secret`).
- `02-postgres.yaml`: Define `PersistentVolumeClaim`, `Deployment` y `Service` para la persistencia de PostgreSQL.
- `03-backend.yaml`: Despliega el backend NestJS con réplicas y balanceo interno `ClusterIP`.
- `04-frontend.yaml`: Despliega el frontend compilado sobre Nginx con réplicas y `Service`.
- `05-ingress.yaml`: Configura el enrutamiento de tráfico HTTP hacia frontend y backend.

```powershell
# 1. Construir las imágenes locales desde la raíz del proyecto
docker compose build

# 2. Aplicar todos los manifiestos en el clúster
kubectl apply -f k8s/

# 3. Revisar estado de Pods, Services, Deployments y Volúmenes en codenet
kubectl get all,configmap,secret,pvc,ingress -n codenet

# 4. Abrir el frontend desde Kubernetes en el navegador (http://localhost:8080)
kubectl port-forward svc/frontend-service 8080:80 -n codenet
```

---

## ☁️ 7. Arquitectura de Despliegue en Producción

- **Frontend Web (Vercel):** [https://codenet-ftth-frontend.vercel.app](https://codenet-ftth-frontend.vercel.app) — SPA compilada con Vite conectada mediante `VITE_API_URL`.
- **Backend API (Render):** Servicio web Node.js (`npm install && npm run build` / `npm run start:prod`) con variables de entorno protegidas y comunicación HTTPS hacia Brevo.
- **Base de Datos (Neon):** Instancia PostgreSQL serverless en la nube con conexión cifrada (`DB_SSL=true`).