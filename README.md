# Extensiones de Control Code

Las extensiones oficiales de [Control Code](https://github.com/luis3132/ControlCode). La app ya trae este repositorio configurado: se instalan desde **Extensiones → Explorar**, o desde la terminal:

```sh
ccode ext search              # lo que hay
ccode ext install controlcode.database
ccode ext update              # todas a su última versión
```

| Extensión | Qué agrega |
|---|---|
| [Database](database) (`controlcode.database`) | PostgreSQL, MySQL/MariaDB y SQLite: explorar y editar datos, correr SQL, y que los agentes lean el esquema y los datos de verdad en vez de adivinarlos. |
| [Docker](docker) (`controlcode.docker`) | Contenedores, imágenes, volúmenes y Docker Hub. Tú y tus agentes manejan el mismo Docker, y ves lo que hacen en vivo. |
| [TypeScript / JavaScript](typescript) (`controlcode.typescript`) | Errores mientras escribes, autocompletado, tipos, ir a la definición y formato, con typescript-language-server. Los agentes reciben los mismos errores. |
| [Rust](rust) (`controlcode.rust`) | Lo mismo con rust-analyzer, y clippy al guardar. |
| [Java](java) (`controlcode.java`) | Lo mismo con Eclipse JDT Language Server, para Maven, Gradle o carpetas sueltas. Necesita Java 21 o más nuevo. |

> Una extensión con programa propio corre con tus permisos. La app te muestra qué pide antes de instalarla.

## Cómo funciona este repositorio

`registry.json` dice qué carpetas son extensiones. Todo lo demás (nombre, versión, descripción, ícono) la app lo lee del `extension.json` de cada una:

```json
{ "name": "Control Code", "extensions": [{ "path": "database" }, { "path": "rust" }] }
```

Para publicar una versión nueva de una extensión, sube su `version` en su `extension.json`: la app compara contra la instalada y ofrece actualizarla.

Cualquiera puede tener su propio repositorio con este mismo formato y sumarlo en **Extensiones → Explorar → Repositorios**, o con `ccode ext registries --add owner/repo`.

## Escribir o modificar una

La guía completa está en [docs/extensiones-guia.md](https://github.com/luis3132/ControlCode/blob/master/docs/extensiones-guia.md). Los agentes de Control Code traen la skill `controlcode-extensions`: pídele a uno "hazme una extensión que…".

Para probar cambios en una de estas, clona el repo y registra tu copia (pisa a la instalada):

```sh
ccode ext remove controlcode.database      # si ya la tenías instalada
ccode ext dev ./database --all
```

Antes de subir cambios:

```sh
node scripts/validate.mjs
```

Revisa que cada carpeta de `registry.json` tenga un `extension.json` válido, que no se repitan los ids y que todo el JavaScript compile. El mismo chequeo corre en cada push.

## Licencia

Apache 2.0, como Control Code.
