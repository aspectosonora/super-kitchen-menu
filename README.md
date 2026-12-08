# Súper Kitchen

Menú móvil de Súper Kitchen. El repositorio conserva las rutas locales de fotos, tipografías y recursos originales. Vercel sirve la experiencia desde `preview-hero/` en la raíz del dominio.

## Vista previa local

Desde la carpeta del proyecto:

```powershell
python -m http.server 8765
```

Abre `http://127.0.0.1:8765/preview-hero/`.

## Publicación

El sitio y las rutas de pedido se publican juntos en Vercel. El backend usa el Admin SDK de Firebase para escribir pedidos en Cloud Firestore; el navegador no tiene acceso directo a los documentos.

## Firebase y pedidos

- Proyecto: `super-kitchen-menu-2026`.
- Firestore: base `(default)` en `northamerica-south1` (Querétaro). Las reglas de `firestore.rules` niegan acceso directo desde clientes.
- Las cuentas de clientes usan Firebase Authentication con correo/contraseña. Los perfiles quedan en `customers/{uid}`; las rutas `/api/customer/*` validan el ID token y entregan saldo e historial. El dominio de producción y `www` están incluidos entre los dominios autorizados.
- Google Sign-In está habilitado en Firebase Authentication. El proyecto usa `clicksonmx@gmail.com` como correo de asistencia y tiene autorizados `superkitchen.com.mx` y `www.superkitchen.com.mx`; la interfaz muestra el botón de Google.
- Fidelidad: 1 punto por cada $10 del subtotal elegible, cada punto descuenta $0.50, mínimo de canje 35 puntos y vencimiento a los seis meses. El envío no genera puntos. Los puntos se acreditan únicamente al marcar un pedido como entregado y pagado; el canje se valida y descuenta en el servidor y se devuelve al cancelar.
- Los pedidos se guardan en `orders` con folio `SK-AAAAMMDD-XXXXXX`, datos de entrega, productos, subtotal, envío, total y estado. El servidor vuelve a validar los precios y extras del menú antes de guardar.
- El envío conserva las tarifas oficiales de Súper Kitchen: 0–3.9 km $35; 4–4.9 $40; 5–5.9 $45; 6–6.9 $50; 7–7.9 $55; 8–8.9 $60; 9–9.9 $65. Constellation, Villa Bonita, Cócorit y Esperanza se cobran a $70. Con autorización explícita del negocio, la API envía dirección y colonia al Worker compartido de The Capital Salad para obtener distancia; el servidor aplica las tarifas de Súper Kitchen y limita las consultas a 8 por IP por minuto. El Worker compartido aún requiere autenticación propia y límites de uso para evitar depender de un endpoint sin HMAC.
- El pedido queda en estado `recibido` al guardarse; eso no significa que Súper Kitchen ya lo haya aceptado. Los cambios de estado se guardan con fecha y actor. Un identificador evita duplicarlo si se reintenta el envío durante 30 días; las referencias vencidas se purgan por lotes al guardar pedidos, ya que el plan Spark no admite TTL de Firestore.
- El panel `/preview-hero/admin.html` usa el correo administrativo configurado y una contraseña almacenada como hash scrypt; la sesión se firma en servidor y se guarda en cookie `HttpOnly`. Incluye resumen diario, filtros y búsqueda de pedidos, paginación, perfiles registrados con saldo de puntos e historial, comanda e información operativa de la sucursal. Los horarios que se muestran son informativos y no editables desde el panel.
- Estados disponibles: recibido, confirmado, preparando, listo, entregado y cancelado. La comanda se imprime desde cada pedido.

### Variables privadas de Vercel

Configura para Production y Preview, sin agregarlas a Git:

| Variable | Valor |
| --- | --- |
| `FIREBASE_PROJECT_ID` | `super-kitchen-menu-2026` |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | JSON de una cuenta de servicio con el rol mínimo `roles/datastore.user` |
| `ADMIN_EMAIL` | Correo administrativo autorizado |
| `ADMIN_PASSWORD_SCRYPT` | Hash producido por `node scripts/hash-admin-password.cjs` |
| `ADMIN_SESSION_SECRET` | Secreto aleatorio de al menos 32 caracteres |
| `GOOGLE_MAPS_API_KEY` | No requerida por Súper Kitchen mientras se use el Worker compartido autorizado para calcular distancias. |

Genera el hash desde una terminal interactiva; la contraseña no se muestra mientras la escribes. Elige una clave única de al menos 14 caracteres. No reutilices la clave de prueba compartida en esta conversación. Para `ADMIN_SESSION_SECRET`, genera un valor con `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"` y pégalo directamente en Vercel. No lo guardes en archivos del repositorio.

La llave de cuenta de servicio es una credencial privilegiada: guárdala únicamente como variable privada de Vercel, limita el rol de la cuenta a Firestore y revoca la llave si se expone. No la subas al repositorio ni la envíes por chat.

Una vez configuradas las variables, publica el proyecto en Vercel. Las reglas cerradas de Firestore ya están publicadas. Si se cambia `firestore.rules` o `firestore.indexes.json`, ejecuta `firebase deploy --only firestore` con la cuenta que administra el proyecto.
