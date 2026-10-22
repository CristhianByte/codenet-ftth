# 🌐 CodeNet FTTH • Sistema de Gestión y Liquidación de Órdenes de Trabajo (Entel Bolivia)

> **Proyecto Individual de Grado / Evaluación (60 Puntos)**  
> **Estudiante:** Cristhian Ernesto Paye Luna  
> **Área:** Redes y Telecomunicaciones / Desarrollo de Software Empresarial  
> **Contratista Asignada:** JH7 SRL LPZ (Contratista de Entel Telecom Bolivia)  
> **Paleta de Colores Oficial:** *Marina* (`#FFF1E7`, `#B5D2E6`, `#326080`, `#805232` con Modo Oscuro Glassmorphism)

---

## 🎯 1. Objetivo del Proyecto
Desarrollar una solución integral multiplataforma (Web y Móvil) para la **gestión, control físico de materiales, liquidación económica automatizada y extracción mediante Agente Inteligente (IA)** de Órdenes de Trabajo (OT) FTTH para técnicos y supervisores de contratistas de instalación de internet y televisión de Entel en Bolivia.

---

## 📌 2. Problemática y Solución Implementada

### Problemática Real en Bolivia
A las contratistas de telecomunicaciones (como JH7 SRL LPZ) no les conviene contratar técnicos en planta con salario fijo, seguro y antigüedad, por lo que se utiliza el modelo de **Pago por Instalación Realizada**:
* **Tipo de Cambio Oficial (Octubre 2026):** `1 USD = 12 Bs`
* **Instalación Nueva FTTH (Router ONT):** `160 Bs` ($13.33 USD)
* **Instalación Nueva + Adición STB (Deco Android TV):** `180 Bs` ($15.00 USD)
* **Solo Adición de Equipo Android / STB:** `60 Bs` ($5.00 USD)
* **Reclamo / Falla Técnica:** `50 Bs` ($4.16 USD)

Los técnicos debían transcribir manualmente cada día en un cuaderno o en hojas de Excel todos los datos (solicitud, cliente, metros de drop, tensores, grampas, etc.) para cobrar a fin de mes, generando pérdida de tiempo y riesgo de errores de cálculo.

### Solución CodeNet FTTH
1. **Agente Inteligente / Extractor IA de PDF:** Escanea el PDF oficial de la Orden de Trabajo de Entel y extrae automáticamente solicitud, cliente, dirección, caja NAP, puerto, OLT, marca ONT y calcula la tarifa en Bs y USD, precargando los materiales estimados.
2. **Sumatoria Automática de Materiales:** Totalizador de metros de cable drop, cable canal, tensores, precintos, grampas, cinta de acero y decodificadores consumidos en el mes.
3. **Módulo Almacén OYM:** Registro y activación de equipos Android TV y routers con captura de fotos y firma táctil de conformidad del cliente en pantalla.
4. **Módulo MOA Digital:** Control de estados de órdenes de campo: *Hoy Día*, *Rezagados*, *Trabajos Futuros* y activación de LOID.
5. **Planilla Mensual y Reporte PDF:** Generación descargable en un clic del informe de liquidación oficial en formato PDF y exportación en CSV/Excel.
6. **Gráficos Estadísticos:** Analítica visual interactiva de rendimiento, ingresos acumulados y consumo de materiales.

---

## 🏆 3. Matriz de Cumplimiento de la Rúbrica (60 Puntos)

| # | Requisito de la Rúbrica | Estado | Implementación en CodeNet |
|---|---|:---:|---|
| 1 | **Objetivo bien definido** | ✅ | Sistema de Gestión, Liquidación y Control FTTH Entel (JH7 SRL LPZ). |
| 2 | **Por lo menos un menú** | ✅ | Menú lateral responsive (Sidebar) + Navbar con drawer móvil. |
| 3 | **CRUD con eliminación lógica** | ✅ | Órdenes de Trabajo, Materiales, Equipos y Usuarios (`isActive: false` y restauración con 1 clic). |
| 4 | **Frontend en React** | ✅ | React 19 + TypeScript + Vite + Tailwind CSS + Framer Motion. |
| 5 | **Backend en NestJS** | ✅ | NestJS 12 + TypeScript + TypeORM + PostgreSQL. |
| 6 | **Validaciones de entrada** | ✅ | `class-validator` y `ValidationPipe` en NestJS + validaciones en React. |
| 7 | **Reporte en PDF** | ✅ | Descarga de Planilla de Liquidación en PDF con `jsPDF` y `jspdf-autotable`. |
| 8 | **Gráfico estadístico** | ✅ | Gráficos estadísticos interactivos de producción, ingresos y materiales. |
| 9 | **Fortaleza de contraseña encriptada** | ✅ | Medidor en tiempo real (Débil, Intermedio, Fuerte) y encriptación `bcrypt`. |
| 10 | **Autenticación (Login/Permisos) + CAPTCHA** | ✅ | JWT Bearer Tokens, roles (`ADMIN`, `SUPERVISOR`, `TECNICO`) y desafío CAPTCHA. |
| 11 | **Bloqueo a 3 intentos fallidos** | ✅ | Bloqueo por 15 minutos al tercer fallo con temporizador regresivo visible. |
| 12 | **Recuperación de contraseña** | ✅ | Flujo con PIN temporal de 6 dígitos con expiración y validación de seguridad. |
| 13 | **Log de acceso (Usuario, IP, Evento, Browser, Fecha/Hora)** | ✅ | Entidad y auditoría `AccessLog` (Ingreso, Salida, Intento Fallido, Bloqueo). |
| 14 | **Responsive para dispositivo móvil** | ✅ | Interfaz móvil táctil adaptada para técnicos en campo (firma táctil, escáner). |
| 15 | **Documentación API con Swagger / Scalar** | ✅ | Swagger UI completo en `http://localhost:3000/api/docs`. |
| 16 | **Subir a GitHub + Enviar a Telegram** | ✅ | Módulo de integración con Bot API de Telegram y URL directa de compartición. |
| 17 | **Despliegue en sitio gratuito** | ✅ | Guía e instrucciones para Vercel (Front), Render (Back) y Neon (Postgres). |
| 18 | **Implementación sobre Docker** | ✅ | `Dockerfile` para backend, `Dockerfile` para frontend y `docker-compose.yml`. |
| 19 | **Implementación sobre Kubernetes (K8s)** | ✅ | Carpeta `k8s/` con Namespace, Deployments, Services, ConfigMaps, Secrets e Ingress. |
| 20 | **Agente Inteligente** | ✅ | Extractor IA heurístico y neuronal para leer PDFs de OT Entel. |

---

## 👥 4. Cuentas de Acceso Preconfiguradas (Base de Datos Inicial)

| Rol | Usuario | Contraseña | Perfil / Uso |
|---|---|---|---|
| **Administrador** | `admin` | `Admin123*` | Control total, gestión de usuarios, auditoría de logs |
| **Supervisor** | `supervisor` | `Super123*` | Supervisión de contratista, aprobación de liquidaciones |
| **Técnico Principal** | `jorge.paye` | `Jorge123*` | Técnico instalador titular de campo |
| **Técnico** | `cristhian.paye` | `Cris123*` | Cristhian Ernesto Paye Luna |
| **Técnico Ayudante** | `nestor.tecnico` | `Nestor123*` | Técnico ayudante en pases aéreos y tendido |

---

## 🚀 5. Ejecución del Proyecto

### Opción A: Ejecución con Docker Compose (Recomendada)
Requiere tener Docker Desktop instalado y en ejecución:
```bash
# Iniciar Base de Datos Postgres, Backend NestJS y Frontend React
docker compose up -d

# Visualizar contenedores activos
docker ps
```
* **Frontend:** `http://localhost:5173`
* **Backend API:** `http://localhost:3000`
* **Swagger Docs:** `http://localhost:3000/api/docs`

---

### Opción B: Ejecución Local en Desarrollo

#### 1. Iniciar Base de Datos PostgreSQL
Asegúrese de que el contenedor de PostgreSQL esté activo en el puerto 5433:
```bash
docker start codenet_db
```

#### 2. Iniciar Backend (NestJS)
```bash
cd backend
npm install
npm run start:dev
```
Servidor activo en: `http://localhost:3000`  
Documentación Swagger: `http://localhost:3000/api/docs`

#### 3. Iniciar Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Aplicación web activa en: `http://localhost:5173`

---

## ☸️ 6. Despliegue en Kubernetes (K8s)
El directorio `k8s/` contiene todos los manifiestos listos para Minikube, MicroK8s o AKS/EKS/GKE:
```bash
# Aplicar todos los manifiestos en orden
kubectl apply -f k8s/

# Verificar el estado en el namespace codenet
kubectl get pods,svc,pvc,ingress -n codenet
```

Archivos incluidos:
* `00-namespace.yaml`: Namespace aislado `codenet`.
* `01-configmap-secrets.yaml`: ConfigMap y Secrets con credenciales seguras.
* `02-postgres.yaml`: PersistentVolumeClaim, Deployment y Service para PostgreSQL.
* `03-backend.yaml`: Deployment replicado (2 réplicas) y ClusterIP para NestJS.
* `04-frontend.yaml`: Deployment replicado (2 réplicas) y Service con Nginx.
* `05-ingress.yaml`: Ingress Controller enrutando `/` a frontend y `/api` a backend.

---

## ☁️ 7. Despliegue en Sitios Gratuitos
1. **Base de Datos:** Crear instancia gratuita en [Neon.tech](https://neon.tech) o [Supabase.com](https://supabase.com) y configurar las credenciales en `.env`.
2. **Backend:** Desplegar el backend en [Render.com](https://render.com) o [Railway.app](https://railway.app) conectando el repositorio de GitHub y fijando `PORT=3000`.
3. **Frontend:** Desplegar en [Vercel](https://vercel.com) o [Netlify](https://netlify.com) configurando el comando de build `npm run build` y la variable de entorno `VITE_API_URL`.

---

## 📱 8. Notificación a Telegram (Punto 16 de la Rúbrica)
Dentro de la aplicación en el módulo **Telegram & Despliegue**:
1. Ingrese el enlace de su repositorio GitHub y el enlace de la demo gratuita.
2. Si dispone de un Bot de Telegram, ingrese su `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`.
3. Presione **Enviar Notificación a Telegram** o utilice el botón de **1-Clic Telegram Share** para despachar el mensaje preformateado a su Inbox de Telegram.
