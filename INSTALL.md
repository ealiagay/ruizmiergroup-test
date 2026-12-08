# Instalación y despliegue

## Requisitos

- Git, Node.js `24.22.3` y pnpm `11.25.0`.
- Docker Desktop en ejecución, o Docker Engine con Docker Compose v2.
- Puerto local `5432` libre para PostgreSQL. Next.js usa el puerto `3000` por defecto.

Si ya tienes Node.js y te falta pnpm, puedes instalar la versión fijada por el proyecto.

```cmd
npm install --global pnpm@11.25.0
```

## 1. Preparar el proyecto

```cmd
git clone https://github.com/ealiagay/ruizmiergroup-test.git
cd ruizmiergroup-test
pnpm install --frozen-lockfile
copy .env.example .env
```

El último comando funciona en CMD y PowerShell. En macOS o Linux usa `cp .env.example .env`.

El valor inicial de `DATABASE_URL` coincide con [Docker Compose](compose.postgres.yaml). Genera un secreto local y pega el resultado en `AUTH_SECRET` dentro de `.env`.

```cmd
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

| Variable                                                               | Uso                                                                                                         |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                         | Conexión de Prisma a PostgreSQL.                                                                            |
| `AUTH_SECRET`                                                          | Firma del JWT de acceso. Debe tener al menos 32 bytes.                                                      |
| `SEED_USERS_PASSWORD`                                                  | Contraseña inicial de las cuentas de prueba. Volver a ejecutar el seed conserva las contraseñas existentes. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Habilitan la subida de archivos. Puedes dejarlas vacías para usar imágenes por URL HTTPS.                   |

### Configurar Cloudinary

1. En la consola de Cloudinary, abre el entorno de producto que usarás para la demo.
2. Copia el nombre de la nube y los valores de **API Key** y **API Secret** a la sección Cloudinary de `.env`. Para el despliegue, usa las variables del servicio Next.js en Railway. [Dónde encontrar las credenciales](https://cloudinary.com/documentation/developer_onboarding_faq_find_credentials)
3. En el formulario de una propiedad, selecciona **Subir imagen** y elige un JPG, PNG o WebP de hasta 5 MB. La misma ficha permite pegar una URL HTTPS sin configurar la integración.

El secreto de Cloudinary se lee únicamente en el servidor. El archivo que se versiona es [`.env.example`](.env.example), con valores de ejemplo.

## 2. Iniciar PostgreSQL y la aplicación

### Levantar PostgreSQL con Docker

1. Abre Docker Desktop y espera a que el motor esté en ejecución. En Windows puedes comprobarlo en la terminal con los siguientes comandos. `docker version` debe mostrar las secciones **Client** y **Server**.

   ```cmd
   docker version
   docker compose version
   ```

2. Desde la raíz del repositorio, inicia PostgreSQL y consulta su estado.

   ```cmd
   pnpm db:up
   pnpm db:status
   ```

   `pnpm db:up` utiliza [`compose.postgres.yaml`](compose.postgres.yaml), inicia PostgreSQL 18 en segundo plano y espera el resultado del _healthcheck_. El contenedor `ruizmiergroup-postgres` debe aparecer como `healthy`. La base escucha en `127.0.0.1:5432` y guarda los datos en el volumen `postgres_data`.

3. Si Docker informa que el puerto `5432` está ocupado, en Windows puedes identificar el proceso con `netstat -ano | findstr :5432`. Si necesitas mantener ese proceso activo, cambia el puerto local del Compose a `127.0.0.1:5433:5432` y pon `5433` en `DATABASE_URL` de tu `.env`.

### Aplicar migraciones y abrir el portal

Con el contenedor saludable, aplica las migraciones del repositorio, genera el cliente de Prisma y carga las cuentas y las propiedades de prueba.

```cmd
pnpm exec prisma migrate deploy
pnpm db:generate
pnpm db:seed
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000), o la URL que indique la terminal de Next.js. Las cuentas y el recorrido de evaluación están en el [README](README.md#probar-el-portal).

Para verificar el proyecto desde la raíz del repositorio, ejecuta estos comandos.

```cmd
pnpm db:validate
pnpm lint
pnpm format:check
pnpm build
```

### Referencia de comandos

**Aplicación y calidad**

| Comando             | Uso                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------- |
| `pnpm dev`          | Inicia Next.js con recarga durante el desarrollo.                                   |
| `pnpm build`        | Genera Prisma Client y compila la aplicación para producción.                       |
| `pnpm start`        | Ejecuta la compilación. Corre `pnpm build` primero.                                 |
| `pnpm lint`         | Revisa el código con ESLint.                                                        |
| `pnpm format:check` | Comprueba el formato con Prettier.                                                  |
| `pnpm format`       | Aplica el formato de Prettier y escribe los cambios.                                |
| `pnpm prepare`      | Instala los hooks de Husky. `pnpm install` lo ejecuta como parte de la instalación. |

**Docker y PostgreSQL local**

| Comando          | Uso                                                                     |
| ---------------- | ----------------------------------------------------------------------- |
| `pnpm db:up`     | Crea o inicia el contenedor y espera a que PostgreSQL esté listo.       |
| `pnpm db:status` | Muestra el estado del contenedor, incluso cuando está detenido.         |
| `pnpm db:logs`   | Sigue los logs de PostgreSQL. `Ctrl+C` cierra la vista de logs.         |
| `pnpm db:stop`   | Detiene el contenedor. Conserva el contenedor y sus datos.              |
| `pnpm db:down`   | Retira el contenedor y la red de Compose. Conserva el volumen de datos. |

**Prisma**

| Comando                                    | Uso                                                                                           |
| ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `pnpm db:validate`                         | Comprueba la sintaxis y las relaciones del esquema de Prisma.                                 |
| `pnpm db:generate`                         | Genera el cliente de Prisma en `generated/prisma`.                                            |
| `pnpm exec prisma migrate deploy`          | Aplica las migraciones versionadas pendientes. Se usa al instalar el repo y en Railway.       |
| `pnpm db:migrate --name nombre_del_cambio` | Crea y aplica una migración al desarrollar cambios de esquema.                                |
| `pnpm db:seed`                             | Carga las cuentas, permisos y propiedades de prueba.                                          |
| `pnpm db:studio`                           | Abre Prisma Studio para consultar los datos de la base configurada.                           |
| `pnpm db:inspect`                          | Lee la estructura de una base con tablas e imprime el esquema introspectado.                  |
| `pnpm db:reset`                            | Borra los datos y vuelve a aplicar las migraciones. Úsalo solo en una base local descartable. |

Tras un `db:reset` local, usa `pnpm db:seed` si quieres volver a cargar los datos de prueba.

## 3. Desplegar en Railway

1. Crea o selecciona un proyecto que tenga un servicio PostgreSQL y conecta el repositorio de GitHub a un servicio Next.js con Railpack. Apunta el servicio web a la rama `main`.
2. En **Variables** del servicio Next.js, configura estas claves. La referencia de base de datos supone que el servicio se llama `Postgres`.

   | Variable                                                               | Valor                                                            |
   | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
   | `DATABASE_URL`                                                         | `${{Postgres.DATABASE_URL}}`                                     |
   | `AUTH_SECRET`                                                          | Un secreto generado para el entorno de Railway.                  |
   | `SEED_USERS_PASSWORD`                                                  | Contraseña inicial de las cuentas de evaluación.                 |
   | `RAILPACK_NODE_VERSION`                                                | `24.22.3`                                                        |
   | `RAILPACK_PRUNE_DEPS`                                                  | `false`, para disponer de Prisma CLI y tsx en el pre-deploy.     |
   | `HUSKY`                                                                | `0`                                                              |
   | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Credenciales del entorno de Cloudinary si se habilita la subida. |

   [Variables de Railway](https://docs.railway.com/variables) · [Variables de Railpack](https://railpack.com/languages/node)

3. En **Settings**, configura los comandos efectivos del servicio.

   | Etapa              | Comando                                           |
   | ------------------ | ------------------------------------------------- |
   | Build              | `pnpm build`                                      |
   | Pre-deploy inicial | `pnpm exec prisma migrate deploy && pnpm db:seed` |
   | Start              | `pnpm start`                                      |

   El build genera Prisma Client y compila Next.js. El pre-deploy inicial aplica las migraciones y carga las cuentas y propiedades. Tras confirmar la primera carga, deja `pnpm exec prisma migrate deploy` para los siguientes despliegues. [Pre-deploy en Railway](https://docs.railway.com/deployments/pre-deploy-command)

4. En **Networking**, genera un dominio público para el servicio web. Si Railway pide el puerto, indica el mismo que aparece en los logs de arranque de Next.js. Abre el dominio y comprueba el catálogo, el inicio de sesión y el recorrido de revisión. [Dominio público de Railway](https://docs.railway.com/networking/public-networking)

### Comprobar la cuenta administrativa

Incluye `pnpm db:seed` en el pre-deploy del primer despliegue que incorpora la cuenta administrativa. El seed crea `admin@example.com` con el rol `ADMIN` y la misma contraseña de demo, definida en `SEED_USERS_PASSWORD`. Si usas `123456` para la evaluación, pon ese valor en la variable existente antes de crear la cuenta. Un seed posterior conserva las contraseñas de las cuentas ya creadas.

Inicia sesión con el administrador y comprueba que aparezcan **Categorías** y **Roles y permisos**. Después puedes volver al pre-deploy habitual de solo migraciones.
