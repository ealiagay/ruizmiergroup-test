# Portal inmobiliario · Ruizmier Group

Portal para consultar propiedades y gestionar su publicación. Los agentes registran las fichas y las envían a revisión. Los supervisores las aprueban o las devuelven con observaciones.

[Demo en Railway](https://ruizmiergroup-test-production.up.railway.app/) · [Repositorio](https://github.com/ealiagay/ruizmiergroup-test) · [Guía de instalación](INSTALL.md) · [Modelo de datos](docs/modelo-datos.md)

## Probar el portal

El catálogo es público. Puedes buscar por título, filtrar por categoría, alternar entre lista y cuadrícula y abrir el detalle de una propiedad. Al desplazarte, el catálogo carga más fichas en bloques de diez.

| Cuenta de prueba | Correo                   | Contraseña local | Acceso                                                                |
| ---------------- | ------------------------ | ---------------- | --------------------------------------------------------------------- |
| Agente           | `agente@example.com`     | `123456`         | Crea, corrige y envía sus propiedades. Puede eliminar sus borradores. |
| Supervisor       | `supervisor@example.com` | `123456`         | Revisa solicitudes, publica y devuelve propiedades con observaciones. |
| Administrador    | `admin@example.com`      | `123456`         | Gestiona categorías, roles y asignaciones de usuarios.                |

El seed crea las tres cuentas en local y en Railway. En local, la contraseña de la tabla corresponde a [`.env.example`](.env.example). En Railway, las cuentas nuevas usan el valor configurado en `SEED_USERS_PASSWORD`. Al repetir el seed se conservan las contraseñas existentes.

### Recorrido de evaluación

1. Como agente, crea una propiedad con título, ubicación, descripción, categoría y precio en dólares. Puedes agregar una imagen por archivo o por URL HTTPS. El servidor consulta el tipo de cambio oficial y guarda el equivalente en bolivianos.
2. Envía el borrador a revisión. Como supervisor, devuélvelo con una observación.
3. Vuelve a entrar como agente, corrige la ficha y reenvíala. Como supervisor, apruébala.
4. Abre el catálogo sin iniciar sesión. Busca el título y verifica que el detalle muestra la fecha de publicación y los precios en USD y BOB.

## Decisiones técnicas

| Área              | Implementación y motivo                                                                                                                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Aplicación        | Next.js App Router, React y TypeScript. El portal y el backend se despliegan juntos, con Route Handlers para autenticación, administración y cambios de propiedades.                                              |
| Interfaz          | Tailwind CSS y componentes de shadcn/ui. Los formularios, filtros y fichas reutilizan componentes para mantener una experiencia consistente.                                                                      |
| Datos             | PostgreSQL 18 y Prisma 7 con migraciones SQL versionadas. Los seeders cargan usuarios, permisos y propiedades de prueba y se pueden volver a ejecutar.                                                            |
| Sesión y permisos | JWT de acceso en cookie `HttpOnly`, con `Secure` en producción, y renovación mediante un token rotativo cuyo hash se guarda en la base. El servidor comprueba la sesión y los permisos antes de ejecutar el CRUD. |
| Tipo de cambio    | La API oficial de Cucu se consulta desde el servidor al crear la propiedad. Prisma guarda el precio, la tasa aplicada y su fecha con tipos decimales para calcular el importe en BOB.                             |
| Imágenes          | Cloudinary recibe las subidas desde el servidor. También se admiten enlaces HTTPS y una imagen ilustrativa cuando no se asigna una foto.                                                                          |
| Publicación       | El supervisor aprueba o devuelve con observaciones. Al aprobar se registra la fecha de publicación. El agente puede eliminar lógicamente sus borradores.                                                          |

`app/` contiene las páginas y rutas HTTP. `modules/` concentra las reglas de autenticación, propiedades y administración. `components/` reúne los elementos reutilizables y `prisma/` contiene el esquema, las migraciones y los seeders.

## Verificación

- Se aplicaron las migraciones en una base local vacía y se ejecutó el seed dos veces para comprobar que no duplicara datos.
- Se probó el flujo de creación, devolución, corrección y publicación, la búsqueda pública y la conversión con la API oficial.
- Se verificaron en local los permisos del CRUD, la rotación y revocación de la sesión y el borrado lógico de borradores. En Chrome se comprobó la carga de más fichas, el reintento y los filtros.
- Pasaron la validación del esquema de Prisma y la compilación de producción. Los comandos están en la [guía de instalación](INSTALL.md#2-iniciar-postgresql-y-la-aplicación).

## Convenciones de desarrollo

Husky ejecuta Commitlint en el hook [`commit-msg`](.husky/commit-msg). Los mensajes siguen Conventional Commits, requieren un _scope_ y tienen un encabezado de hasta 72 caracteres. El código Gitmoji es opcional. [Ver configuración](commitlint.config.cjs)

```text
feat(properties): :sparkles: agregando catalogo y revision
docs(readme): :memo: detallando convenciones de trabajo
```

| Comando             | Qué hace                                                   |
| ------------------- | ---------------------------------------------------------- |
| `pnpm format:check` | Comprueba el formato con Prettier sin modificar archivos.  |
| `pnpm format`       | Aplica el formato de Prettier a los archivos del proyecto. |
| `pnpm lint`         | Ejecuta ESLint para detectar problemas de código.          |

Las comprobaciones de formato y código se ejecutan manualmente antes de subir cambios. [Archivos excluidos de Prettier](.prettierignore)

## Mejoras con más tiempo

- Automatizar el recorrido del agente y el supervisor en CI con una base de pruebas y respuestas controladas del servicio de tipo de cambio.
- Registrar el historial completo de revisiones con fecha, responsable y observaciones. La ficha guarda la observación vigente.
- Incorporar límites de intentos de inicio de sesión y un flujo de recuperación de contraseña.
- Incorporar una galería de imágenes por propiedad y una interfaz para restaurar borradores eliminados.

## Uso de IA

Usé Codex como apoyo para revisar la arquitectura, implementar y ajustar componentes y módulos, diagnosticar el despliegue y redactar la documentación. La habilidad de PDF ayudó a revisar el enunciado. Los cambios se verificaron con inspección del código, ESLint, Prettier, la compilación de Next.js y pruebas locales con PostgreSQL y Chrome mediante Playwright.
