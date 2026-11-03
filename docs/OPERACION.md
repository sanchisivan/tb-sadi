# Operación y revisión

## Publicación

Copiar el contenido de `shiny-app/` a una carpeta de aplicación de Shiny Server. La cuenta que ejecuta la aplicación necesita permisos para escribir en su directorio de datos. No se debe incluir `private/` en recursos estáticos ni en el repositorio.

El despliegue debe conservar los registros recibidos y aprobados. El código no requiere credenciales de bases de datos ni acceso a otras aplicaciones del servidor.

## Almacenamiento

`TB_SADI_DATA_DIR` permite elegir un directorio persistente. Si no se establece, se utiliza `private/` dentro de la carpeta de la aplicación, fuera de `www`.

- `contributions/<identificador>/record.json`: aporte, estado y datos de contacto del colaborador.
- `services/<identificador>.json`: campos públicos de un servicio revisado.

Cada envío obtiene una carpeta exclusiva y se escribe mediante un archivo temporal seguido de un cambio de nombre. Los reintentos con el mismo identificador devuelven el código del aporte original. No se publica información pendiente.

Se deben respaldar los datos con un procedimiento institucional y verificar que no sean accesibles mediante URLs públicas. En la publicación inicial se comprobó que el archivo privado del aporte de prueba respondía HTTP 404.

## Revisión

Desde la carpeta de la aplicación y con acceso autorizado al servidor:

```text
Rscript R/review_contributions.R list
Rscript R/review_contributions.R approve CODIGO RESPONSABLE https://fuente-institucional/
Rscript R/review_contributions.R reject CODIGO RESPONSABLE "Motivo de rechazo"
```

La revisión requiere verificar identidad del servicio, dirección de acceso, coordenadas, sector, complejidad, prestaciones, recepción y contacto institucional. Las coordenadas y una fuente pública son obligatorias para aprobar. Si faltan datos, deben completarse y verificarse antes de la aprobación.

Solo los campos públicos se incorporan a `services/`. El nombre y correo del colaborador, junto con las observaciones internas, permanecen en el aporte. Las propuestas de baja requieren revisión manual; no eliminan registros automáticamente.

La revisión no está expuesta mediante una interfaz pública. Antes de incorporar datos operativos debe designarse un responsable institucional y acordarse el proceso de actualización.

## Alcance clínico

La sección de orientación consulta criterios de hospitalización de adultos de las pautas nacionales de 2026. Las respuestas permanecen en el navegador y no alteran la búsqueda de servicios. La adaptación requiere revisión clínica institucional; no proporciona un diagnóstico ni una probabilidad de TB.
