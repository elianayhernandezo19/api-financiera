## api-financiera

API REST para análisis y comparación de algoritmos de ordenamiento — backend Node/Express.

Preparada para desplegar en Render. Cambios importantes en esta rama:

- `src/config/db.config.js` ahora usa `process.env.DATABASE_URL` si está presente e intenta conectar vía SSL.
- `src/index.js` acepta `SKIP_DB_CHECK=true` para saltarse la comprobación inicial de conexión a la base de datos (útil en despliegues temporales).
- Añadido `render.yaml` de ejemplo para crear el servicio en Render sin incluir secretos.
 - Añadido endpoint de salud `GET /healthz` (comprueba conectividad con la base de datos). 

Pasos rápidos para desplegar en Render
1. En Render, crea un nuevo Web Service o utiliza `render.yaml` (Render puede detectar el archivo y crear el servicio). 
	- Build Command: `npm install`
	- Start Command: `npm start`

2. Crear o añadir una base de datos Postgres en Render (New → PostgreSQL). Si ya importaste tu `.dump`, continúa.

3. Adjuntar la DB al servicio (desde la página de la base de datos: Attach → elige `api-financiera`).
	- Al adjuntar, Render inyectará la variable `DATABASE_URL` en el servicio.

4. (Si no adjuntas) Añade manualmente en el servicio: `DATABASE_URL` = `postgres://USER:PASSWORD@HOST:PORT/DBNAME` (marcar como Secret).

5. Desplegar y revisar logs. Deberías ver:
	- "✓ Conexión a base de datos establecida"
	- "Servidor iniciado en puerto ..."

Probar localmente
```powershell
$env:DATABASE_URL='postgres://USER:PASSWORD@HOST:PORT/DBNAME'
cd "c:\Users\yiset\Documents\Análisis de algoritmos\api-financiera"
npm install
npm run dev
```

Si quieres arrancar sin conectar la DB (por ejemplo para comprobar rutas sin persistencia):
```powershell
$env:SKIP_DB_CHECK='true'
cd "c:\Users\yiset\Documents\Análisis de algoritmos\api-financiera"
npm install
npm run dev
```

No incluyas `DATABASE_URL` en el repo. Usa el dashboard de Render para variables secretas o la funcionalidad Attach de Render.

Si quieres, puedo generar un `render.yaml` más avanzado o ayudarte a crear el Web Service en Render y adjuntar la DB desde el dashboard; dime cómo prefieres proceder.
