# ERP — Predicción de inventario (simulada)

Aplicación full stack de demostración: gestión básica de productos y “predicción” de inventario mediante **reglas fijas** (no hay modelos de machine learning). Incluye autenticación JWT, API Spring Boot con PostgreSQL, frontend Angular 21 (interfaz clara sobre fondo blanco) y contenedores Docker para el backend.

## Tecnologías

| Capa | Tecnología |
|------|------------|
| Backend | Java 21, Spring Boot 3.4, Spring Security, JJWT, JPA/Hibernate |
| Base de datos | PostgreSQL 16 |
| Auth | JWT (registro, login, rutas protegidas) |
| Frontend | Angular 21, HttpClient, interceptores, guards, Reactive Forms |
| Contenedores | Docker, Docker Compose |

## Estructura

```
ERP/
├── backend/          # API Spring Boot + Dockerfile + compose
├── frontend/         # Angular 21 (solo ejecución local)
└── README.md
```

## Backend local (Docker)

Requisitos: Docker Desktop (o Docker Engine + Compose).

1. Copia variables de entorno:

   ```powershell
   cd backend
   copy .env.example .env
   ```

2. Edita `.env` si quieres cambiar usuario/clave de BD o `JWT_SECRET` (en producción usa un secreto largo y aleatorio).

3. Levanta servicios:

   ```powershell
   docker compose up --build
   ```

4. Comprueba salud:

   ```powershell
   curl http://localhost:8081/api/health
   ```

La API queda en `http://localhost:8081` (variable `HOST_API_PORT` en `docker-compose.yml`; por defecto evita choques con otros servicios en 8080). PostgreSQL en el host usa el puerto **15432** (`HOST_DB_PORT`), no el 5432 del contenedor interno.

## Backend local (sin Docker)

Requisitos: JDK 21, Maven, PostgreSQL en ejecución.

1. Crea la base `erp_inventory` y un usuario con permisos.
2. Exporta variables (PowerShell):

   ```powershell
   $env:DB_HOST="localhost"
   $env:DB_PORT="5432"
   $env:DB_NAME="erp_inventory"
   $env:DB_USER="erp"
   $env:DB_PASSWORD="erp_secret"
   $env:JWT_SECRET="cambiar-este-secreto-en-produccion-minimo-32-caracteres!!"
   ```

3. En la carpeta `backend`:

   ```powershell
   mvn -DskipTests package
   java -jar target/inventory-prediction-api-1.0.0.jar
   ```

## Frontend local

Requisitos: Node.js 20+ (probado con Node 22).

```powershell
cd frontend
npm install
npm start
```

Abre `http://localhost:4200`.

### Apuntar el frontend al backend en AWS

`ng serve` usa la configuración **development**, que reemplaza `environment.ts` por `src/environments/environment.development.ts`. Edita **ese archivo** y cambia `apiUrl` a la URL pública del backend, por ejemplo:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://EC2_PUBLIC_IP:8080'
};
```

Reinicia `npm start`. En el servidor, la variable `CORS_ALLOWED_ORIGINS` del backend debe incluir `http://localhost:4200` (ya es el valor por defecto en los compose).

## Probar registro y login

1. Abre el frontend en `http://localhost:4200`.
2. **Administrador** (creado automáticamente al iniciar el backend si no existe):
   - Usuario: `admin`
   - Contraseña por defecto: `Admin123!` (cámbiala con variables `ADMIN_USERNAME`, `ADMIN_INITIAL_PASSWORD`, etc. en `.env` o entorno).
   - Puede **crear, editar stock y eliminar** productos.
3. **Registro público**: cualquier persona puede crear una cuenta; es rol **USER** (solo **ver** productos y usar **predicciones**).
4. Tras login/registro se guarda JWT y roles en `localStorage`; el interceptor envía el token.

Endpoint **GET** `/api/auth/me` (con JWT): devuelve `username` y `roles` (`["USER"]` o `["ADMIN"]`).

## Endpoints principales

Base URL: `{apiUrl}` (p. ej. `http://localhost:8081` con Docker Compose local).

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/api/health` | No | Estado del servicio |
| POST | `/api/auth/register` | No | Registro (rol USER; devuelve JWT y `roles`) |
| POST | `/api/auth/login` | No | Login (devuelve JWT y `roles`) |
| GET | `/api/auth/me` | Bearer JWT | Usuario actual y roles |
| POST | `/api/products` | Bearer JWT **ADMIN** | Crear producto |
| GET | `/api/products` | Bearer JWT | Listar productos |
| GET | `/api/products/{id}` | Bearer JWT | Detalle |
| PATCH | `/api/products/{id}/stock` | Bearer JWT **ADMIN** | Body: `{"stockActual": number}` |
| DELETE | `/api/products/{id}` | Bearer JWT **ADMIN** | Eliminar producto |
| POST | `/api/predictions/product/{productId}` | Bearer JWT | Body: `{"demandaPromedioMensual": number}` |
| GET | `/api/predictions` | Bearer JWT | Listar predicciones |
| GET | `/api/predictions/product/{productId}` | Bearer JWT | Última predicción del producto |

### Lógica simulada de predicción

Se calcula `mesesEstimados = stockActual / demandaPromedioMensual` y la recomendación, en este orden:

1. Si `stockActual <= stockMinimo` → *Reabastecer urgentemente*
2. Si el cociente es **&lt; 1** → *Comprar inventario este mes*
3. Si está entre **1 y 3** → *Inventario estable, revisar pronto*
4. Si es **&gt; 3** → *Inventario suficiente*

## Despliegue del backend en AWS (EC2, Free Tier)

Enfoque sencillo: una instancia **EC2** (Amazon Linux 2023 o Ubuntu) con Docker y Docker Compose; mismo `docker-compose.prod.yml` que en el repositorio.

### 1. Abrir el puerto de la API (Security Group)

En la consola AWS: **EC2 → Security Groups → reglas de entrada**:

- Tipo: **Custom TCP**
- Puerto: **8080** (o el que uses en `SERVER_PORT`)
- Origen: **Mi IP** para pruebas, o **0.0.0.0/0** solo si aceptas exposición pública (no recomendado para datos reales).

Así el navegador y el frontend local podrán llamar a `http://IP_PUBLICA:8080`.

### 2. Crear o elegir clave SSH (.pem)

Si aún no tienes par:

```powershell
aws ec2 create-key-pair --key-name erp-demo-key --query "KeyMaterial" --output text | Out-File -Encoding ascii erp-demo-key.pem
```

Restringe permisos del archivo (en Windows, propiedades del archivo → seguridad).

### 3. Lanzar instancia (ejemplo PowerShell)

Ajusta `ami-xxxxxxxx`, `subnet-xxx`, `sg-xxx` a tu cuenta/región. AMI sugerida: **Amazon Linux 2023**.

```powershell
$AMI = "ami-xxxxxxxx"           # Amazon Linux 2023 en tu región
$SG  = "sg-xxxxxxxx"
$SUBNET = "subnet-xxxxxxxx"

aws ec2 run-instances `
  --image-id $AMI `
  --instance-type t3.micro `
  --key-name erp-demo-key `
  --security-group-ids $SG `
  --subnet-id $SUBNET `
  --associate-public-ip-address `
  --count 1
```

Anota la **IP pública** de la instancia.

### 4. Conectar por SSH

Amazon Linux 2023 (usuario `ec2-user`):

```powershell
ssh -i erp-demo-key.pem ec2-user@EC2_PUBLIC_IP
```

Ubuntu (usuario `ubuntu`):

```powershell
ssh -i erp-demo-key.pem ubuntu@EC2_PUBLIC_IP
```

### 5. Instalar Docker y Docker Compose plugin

**Amazon Linux 2023:**

```bash
sudo dnf update -y
sudo dnf install -y docker
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user
# Cierra sesión SSH y vuelve a entrar para aplicar el grupo "docker"
docker compose version
```

Si `docker compose` no existe, instala el plugin según la [documentación oficial de Docker](https://docs.docker.com/engine/install/) para tu distro.

### 6. Subir el proyecto al servidor

Opción A — **Git**:

```bash
sudo dnf install -y git   # o apt en Ubuntu
git clone https://github.com/TU_USUARIO/TU_REPO.git
cd TU_REPO/backend
```

Opción B — **SCP desde tu PC (PowerShell)**:

```powershell
scp -i erp-demo-key.pem -r C:\Users\USER\Desktop\ERP\backend ec2-user@EC2_PUBLIC_IP:~/erp-backend
```

Luego en el servidor: `cd ~/erp-backend`.

### 7. Archivo `.env` en el servidor

```bash
cd ~/erp-backend   # o la ruta donde esté el backend
nano .env
```

Ejemplo:

```env
DB_NAME=erp_inventory
DB_USER=erp
DB_PASSWORD=UNA_CLAVE_SEGURA
JWT_SECRET=UN_SECRETO_LARGO_Y_ALEATORIO_MINIMO_32_CARACTERES
SERVER_PORT=8080
CORS_ALLOWED_ORIGINS=http://localhost:4200
```

### 8. Levantar en producción

```bash
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml logs -f backend
```

### 9. Verificar

Desde tu PC:

```powershell
curl http://EC2_PUBLIC_IP:8080/api/health
```

Registro de prueba:

```powershell
curl -X POST http://EC2_PUBLIC_IP:8080/api/auth/register `
  -H "Content-Type: application/json" `
  -d "{\"username\":\"demo\",\"email\":\"demo@example.com\",\"password\":\"demo123\"}"
```

## Archivos Docker relevantes

- `backend/Dockerfile` — build multi-stage (Maven + JRE 21).
- `backend/docker-compose.yml` — desarrollo local (expone Postgres y API).
- `backend/docker-compose.prod.yml` — mismo stack, pensado para EC2 (volúmenes y `restart`).

Variables usadas por el backend: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `SERVER_PORT`, y opcionalmente `CORS_ALLOWED_ORIGINS` (lista separada por comas).

## Notas

- El frontend **no** se despliega en AWS en este proyecto; solo se ejecuta en local y consume la URL pública del backend.
- Los costos de EC2 pueden aplicar según región y tipo de instancia; **t3.micro** suele entrar en Free Tier si tu cuenta es elegible (ver condiciones actuales en AWS).
- Cambia siempre `JWT_SECRET` y las credenciales de PostgreSQL en entornos reales.
