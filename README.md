# Perri Club

Aplicación de reservas para guardería y hotel de perros, con React, FastAPI, PostgreSQL y Supabase Auth. La interfaz está disponible en español e inglés. Para reservar se requiere una cuenta autenticada con correo y contraseña; Google y Apple quedan para una etapa posterior.

## Alcance

Cada solicitud corresponde a un perro y queda **pendiente** hasta que un administrador la apruebe o rechace. Las solicitudes pendientes y aprobadas ocupan un espacio; las rechazadas o canceladas lo liberan. El cliente puede cancelar sus solicitudes pendientes o aprobadas. Los cupos son independientes por servicio y se guardan en la base de datos. La guardería incluye el último día; el hotel incluye las noches desde la entrada hasta el día anterior a la salida. No hay pagos ni notificaciones automáticas.

Las tarifas iniciales son ₡7.000 por día de guardería y ₡13.000 por noche de hotel. Los administradores pueden cambiarlas en Administración; solo afectan a nuevas solicitudes. Cada reserva conserva la tarifa y el total al solicitarla. Si la tarifa cambia mientras el cliente prepara una solicitud, debe revisar el nuevo importe antes de enviarla. Las reservas existentes sin precio conservan ese dato como no disponible; sus duraciones se calculan a partir de las fechas.

Cada usuario autenticado puede crear y editar perfiles de sus perros con nombre, fecha de nacimiento y condiciones especiales opcionales. Las nuevas reservas requieren seleccionar un perfil propio. Los administradores pueden consultar la fecha de nacimiento y las condiciones actuales del perfil al revisar una reserva. El nombre de la reserva conserva el valor que tenía al enviarse. Las reservas anteriores permanecen sin perfil vinculado y conservan su nombre y notas; no se crean perfiles automáticamente. Vacunas y desparasitaciones quedan fuera de esta versión.

PostgreSQL puede ejecutarse localmente y luego alojarse en Azure Database for PostgreSQL, conservando el mismo motor y API. El API usa bloqueos transaccionales de PostgreSQL para evitar sobreventa, incluso con varias instancias. Configura almacenamiento persistente y respaldos; la autenticación con Supabase sigue siendo un servicio externo.

Las solicitudes pendientes no caducan automáticamente: el administrador debe revisarlas para liberar o confirmar los espacios. Antes de publicar el servicio, configura protección contra abuso y límites de solicitudes en el despliegue y en Supabase.

## Configuración

1. Crea un proyecto Supabase, habilita correo/contraseña y confirmación de correo. Configura la URL del sitio y las URL de redirección permitidas para el frontend, incluido `http://localhost:5173` en desarrollo. Deshabilita los proveedores Google y Apple por ahora. Si usas `http://127.0.0.1:5173`, agrégalo también a las redirecciones permitidas.
2. Copia `frontend/.env.example` a `frontend/.env.local` y coloca la URL y la clave pública (anon/publishable) de Supabase en `VITE_SUPABASE_PUBLISHABLE_KEY`. También se admite el nombre anterior `VITE_SUPABASE_ANON_KEY`. Nunca uses la clave `service_role` en el frontend.
3. Instala PostgreSQL localmente y crea una base de datos `perri` y un usuario con permisos para crear tablas en ella. También puedes ejecutarlo con Docker y un volumen persistente. Usa una contraseña propia; no la guardes en el repositorio.
4. Copia `backend\.env.example` a `backend\.env` y configura `DATABASE_URL`, la misma URL y clave pública de Supabase y los orígenes permitidos de CORS. El API y Alembic cargan este archivo automáticamente; las variables de entorno ya existentes tienen prioridad. Reinicia el API tras cambiarlo. El archivo está excluido de Git y no debe compartirse.
5. Instala y ejecuta:

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r backend\requirements.txt
.\.venv\Scripts\python -m alembic -c backend\alembic.ini upgrade head
.\.venv\Scripts\python -m uvicorn backend.app:app --reload
```

En otra terminal:

```powershell
cd frontend
npm install
npm run dev
```

Abre `http://localhost:5173`. El API está en `http://localhost:8000` y su esquema OpenAPI interactivo en `http://localhost:8000/docs`. Ajusta `CORS_ORIGINS` y `VITE_API_URL` para despliegue. El API valida cada sesión consultando el endpoint de usuario de Supabase y exige correo verificado. El servicio de Supabase debe estar disponible para las operaciones autenticadas.

Para Azure, crea Azure Database for PostgreSQL, restaura un respaldo de PostgreSQL (por ejemplo, con `pg_dump` y `pg_restore`) y configura `DATABASE_URL` con el host, usuario, contraseña y TLS con verificación del certificado (`sslmode=verify-full` y `sslrootcert`). Codifica los caracteres especiales del usuario y contraseña en la URL. Configura red y credenciales según tu entorno y aplica las migraciones antes de iniciar la aplicación.

## Migraciones

Alembic versiona el esquema en `backend/migrations/versions`. Ejecuta `python -m alembic -c backend\alembic.ini upgrade head` con `DATABASE_URL` configurada antes de iniciar o actualizar el API; este no arranca si la base no está en la versión esperada. Ejecuta las migraciones desde un solo proceso durante cada despliegue. La primera migración crea las tablas o adopta la tabla `reservations` creada por versiones anteriores solo si su estructura coincide, sin borrar datos. Si detecta diferencias, falla para que se revisen manualmente.

La migración `0002` crea `administrators` y `service_settings`. Al aplicarse por primera vez, copia los valores anteriores `ADMIN_EMAILS`, `DAYCARE_CAPACITY` y `HOTEL_CAPACITY` si están configurados; si no, los cupos son 10 y no se crea ningún administrador. Los correos se normalizan a minúsculas y las variables de entorno tienen prioridad sobre el archivo `.env`. Después de la migración, elimina esas variables de `.env`: el API usa únicamente las tablas y cambios posteriores en las variables no las actualizan.

Para administrar estos datos utiliza el Query Tool de pgAdmin en la base correspondiente. Concede acceso solo a correos verificados de confianza y asegúrate de que cada administrador tenga una cuenta Supabase confirmada:

```sql
INSERT INTO administrators (email) VALUES ('correo-verificado@example.com');
UPDATE service_settings SET capacity = 15 WHERE service = 'daycare';
UPDATE service_settings SET capacity = 10 WHERE service = 'hotel';
```

Los cambios se aplican sin reiniciar el API. Reducir un cupo por debajo de las reservas existentes no cancela reservas; no habrá nuevos espacios hasta que haya disponibilidad. Un downgrade de `0002` elimina ambas tablas y sus datos.

La migración `0003` crea `dogs` y vincula las nuevas reservas con sus perfiles; conserva las reservas anteriores sin vincular. Un downgrade de `0003` elimina todos los perfiles y sus vínculos; respalda los datos antes de ejecutarlo.

La migración `0004` guarda las tarifas actuales en `service_settings` y duración, tarifa y total históricos en `reservations`. Las reservas preexistentes no reciben precios inventados. Un downgrade elimina las tarifas y los importes históricos; respalda los datos antes de ejecutarlo.

Para cambios futuros, crea una revisión con `python -m alembic -c backend\alembic.ini revision -m "descripcion"` y escribe sus operaciones `upgrade` y `downgrade`. No hay autogeneración de modelos. Haz un respaldo antes de actualizar y revisa especialmente los `downgrade`: pueden eliminar datos.

## API y futura integración MCP

Las operaciones están expuestas como HTTP/JSON y documentadas en OpenAPI, independientemente de la interfaz: `GET /api/availability`, `GET /api/service-prices`, `GET/POST /api/dogs`, `PUT /api/dogs/{id}`, `POST/GET /api/reservations`, `POST /api/reservations/{id}/cancel`, `GET /api/me` y los endpoints administrativos `GET /api/admin/reservations`, `PATCH /api/admin/reservations/{id}` y `PUT /api/admin/service-prices/{service}`. Para crear una reserva se envía `dog_id` de un perfil propio y `expected_price_per_day` obtenido de las tarifas actuales. Si la tarifa cambió, el API devuelve `409` con `detail: "price_changed"`; el cliente debe consultar de nuevo y pedir confirmación antes de reintentar. Todos los importes son colones costarricenses (CRC). Envía el token de acceso del usuario en `Authorization: Bearer <token>` para operaciones autenticadas. Un futuro servidor MCP puede envolver estas operaciones utilizando la autorización del usuario; no hay servidor MCP implementado ni acceso anónimo a reservas.

## Pruebas

```powershell
.\.venv\Scripts\python -m pip install -r backend\requirements-dev.txt
$env:TEST_DATABASE_URL="postgresql://perri:YOUR_PASSWORD@localhost:5432/perri_test"
.\.venv\Scripts\python -m pytest backend\tests
cd frontend
npm run build
```

Las pruebas crean y eliminan esquemas aislados en la base indicada; usa una base de pruebas dedicada y un usuario con permiso para crear esquemas.
