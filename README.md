# Áurea — GitHub Pages

Versión estática de Áurea preparada para publicarse directamente con **GitHub Pages**.

## Publicar

1. Crea un repositorio en GitHub, por ejemplo `aurea`.
2. Sube **el contenido de esta carpeta** a la raíz del repositorio.
3. En GitHub abre:
   `Settings` → `Pages`.
4. En **Build and deployment**, selecciona:
   `Deploy from a branch`.
5. Selecciona:
   - Branch: `main`
   - Folder: `/ (root)`
6. Guarda los cambios.
7. GitHub mostrará la URL pública del sitio.

La dirección normalmente tendrá este formato:

`https://TU-USUARIO.github.io/aurea/`

## Archivos principales

- `index.html` — página pública.
- `registro.html` — registro de cliente.
- `login.html` — acceso.
- `pedido.html` — pedidos.
- `cuenta.html` — cuenta del cliente.
- `admin/setup.html` — configura un administrador demo.
- `admin/index.html` — panel.
- `admin/orders.html` — pedidos.
- `admin/products.html` — productos.
- `admin/users.html` — usuarios.

## Importante: GitHub Pages es estático

GitHub Pages publica HTML, CSS y JavaScript. No ejecuta PHP.

Por esa razón, esta versión usa **localStorage** para demostrar:
- cuentas,
- sesiones,
- pedidos,
- productos,
- stock,
- precios,
- usuarios,
- roles cliente/administrador.

### Limitación

Los datos existen únicamente en el navegador donde se crean.

Ejemplo:
- Si registras un pedido en tu laptop, el administrador de esa misma laptop puede verlo.
- Si otra persona abre la URL desde otro teléfono, tendrá su propia base local vacía.

Por eso esta versión sirve para:
- presentación académica,
- demostración visual,
- mostrar la página en internet,
- probar el flujo de cliente y administrador.

No debe utilizarse como una tienda real.

Para que pedidos y usuarios sean compartidos entre todos los dispositivos se necesita un backend real, por ejemplo el servidor PHP/MariaDB de la otra versión.

## Administrador demo

Primero abre:

`admin/setup.html`

Crea tu cuenta de administrador. No existe una contraseña predeterminada.

## Favicon

Incluye:
- `assets/img/favicon.ico`
- `assets/img/favicon.png`
- `assets/img/apple-touch-icon.png`

## Paleta

- Dorado miel: `#D8A741`
- Café jengibre: `#614621`
- Verde oliva suave: `#908652`
