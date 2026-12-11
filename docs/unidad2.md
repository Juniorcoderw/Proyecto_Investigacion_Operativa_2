# Segunda unidad

## Alcance y plan de integración

Extensión del sistema existente, sin reemplazar PERT–CPM, Inventarios ni Decisiones.

El [sílabo 2026 II](https://drive.google.com/file/d/1NvJzlnz5iWGmq_LGvB7mdoFfsAfkA-HL/view) presenta una discrepancia: el encabezado de la unidad dice Colas, Montecarlo y Programación dinámica, pero las semanas 12 y 13 desarrollan Pronósticos. La implementación sigue el calendario y las prácticas 08 a 12: Colas, Pronósticos y Dinámica. Montecarlo no se presenta como implementado.

1. Identificar las variantes del calendario y las guías.
2. Separar motores matemáticos, casos con procedencia e interfaz compartida.
3. Mantener ingreso lateral, tabla ampliable, un botón de cálculo y resultados a la derecha.
4. Integrar portada, menú y entrada ESIS existentes.
5. Contrastar resultados analíticos y probar la interacción antes de publicar.

## Cobertura

| Módulo | Variantes | Casos |
|---|---|---|
| Colas | M/M/1, M/M/s, M/D/1, M/G/1 y población finita con varios técnicos | Seis ejercicios de la práctica 08 |
| Pronósticos | Ingenuo, móvil simple, ponderado, suavización y tendencia lineal | Cinco ejercicios de la práctica 09 y seis de la 10, con sus incisos precargados |
| Dinámica | Ruta dirigida sin ciclos, mochila no acotada, recursos exactos, científicos independientes y reparto de leche | Tres casos de la práctica 11 y dos de la 12 |

Los métodos cualitativos de pronóstico se explican en el material del curso, pero no se convierten artificialmente en un cálculo numérico. Semipromedios y estacionalidad se retiraron del catálogo visible para priorizar exclusivamente las prácticas 09 y 10. Calzado incluye proyecciones para T9 y T10.

## Fuentes revisadas

- [Práctica 08 y sus seis ejercicios](https://drive.google.com/file/d/13a1oPLqcTAXAhQiihb26qbhYhhK0XxoX/view).
- [Teoría de colas](https://drive.google.com/file/d/1EuR2utFbjeQ75lX0IAYGZij0CLeCgjo_/view).
- [Práctica 09](https://drive.google.com/file/d/1wnbh1E6IpbOuIop0Dz8cWwt-ojL7F7uY/view).
- [Práctica 10](https://drive.google.com/file/d/11ZARVLmO8QIYXNBQ_GMlJPgZmi-9juDP/view).
- [Teoría de pronósticos](https://drive.google.com/file/d/1hzwJJjelrV9jP4Nywfxn-dxbHTyzCXoU/view).
- [Práctica 11 determinística](https://drive.google.com/file/d/1N8k6JhkDm-M3TKe0ciBXgXzNLQBxaB8P/view).
- [Práctica 12 probabilística](https://drive.google.com/file/d/1RYWkcfqh9EFWfLeESJaSTE-9Vp4_2fFx/view).
- [Teoría determinística y probabilística](https://drive.google.com/file/d/1i3pjxRd_97N5yPcZBRFFZwtMuAVB_F6v/view).

No se modificaron archivos de Drive. Los enunciados en el sistema son resúmenes operativos de cada caso, con los datos originales y vínculo a su guía.

## Validación y criterios

Ejecutar `node tests/unidad2.mjs`. Incluye 245 contrastes numéricos y validaciones adicionales, identidades de Little, consistencia M/D/1 y M/G/1, probabilidades finitas, pesos, inicialización tardía y enumeración independiente de asignaciones. Se prueban 78 combinaciones de pronóstico y sistemas con hasta 100 servidores. El catálogo actualizado incluye 56 casos e incisos (14 de colas, 32 de pronósticos y 10 de dinámica), todos ejecutados por las pruebas numéricas.

| Caso | Resultado de control |
|---|---|
| Banco | Utilización 80 %, L 4, Lq 3.2, W 20 min, Wq 16 min |
| Detergente ponderado | 353.6 cajas |
| Botellas ponderado | 155.5 unidades |
| Botellas suavizado desde junio | 150.4 unidades |
| Ruta | 1 → 4 → 5 → 7, distancia 21 |
| Mochila | 2 unidades del artículo 1, ingreso 62 miles |
| Trabajadores | A 2, B 0, C 1, utilidad 13 |
| Científicos | A 1, B 0, C 1, fracaso conjunto 0.06 |
| Leche | Ingreso 9.75, utilidad 3.75; políticas 1/3/2 y 2/2/2 |

Estos contrastes no equivalen a una nueva sesión de comprobación en POM QM. Los casos probabilísticos se verifican analíticamente; no se afirma que exista un módulo compatible en todas las versiones de POM QM.

## Lectura de gráficas y límites

Colas muestra una distribución de unidades en el sistema para M/M y población finita, no una simulación animada de llegadas. Para M/D y M/G se comparan los tiempos medios. La población infinita dibuja un tramo de probabilidades, no toda la cola de la distribución.

Pronósticos representa real y estimado sobre periodos consecutivos. Los errores de métodos con diferente arranque no deben compararse directamente. Los ajustes de tendencia usan toda la muestra y no son errores de validación fuera de muestra. MAPE excluye datos reales cero.

Dinámica representa la primera política óptima y lista los empates. En ruta se dibujan también las conexiones alternativas alcanzables y las distancias de cada arco. El desarrollo por estados está desplegable. Recursos y científicos asignan exactamente el total; mochila admite capacidad sobrante. Las tablas de asignación editan los rendimientos de las cantidades disponibles en el caso. Límite de 100 políticas mostradas, recurso máximo 100 y 40 etapas o arcos para mantener la interfaz manejable.

Los visores incluyen acercar, alejar y ajustar. El diálogo de ampliación mueve el mismo formulario y lo devuelve con Escape o Reducir, sin duplicarlo. Cambiar datos invalida la salida anterior hasta volver a calcular.

## Ajuste a las prácticas

Dinámica ofrece únicamente Determinística y Probabilística. El caso identifica el problema y configura el formulario. El desarrollo muestra aporte inmediato, mejor resultado posterior y resultado combinado por cada decisión factible, separado por etapas, seguido del resumen óptimo por estado.

## Publicación

Publicación solicitada el 10 de diciembre de 2026 tras revisión de casos, validación numérica y comprobación visual. La inicialización de suavización no se cuenta como pronóstico calculado para las métricas: si no hay periodos posteriores observados, se indica que no hay evaluación disponible. En tendencia y semipromedios las métricas de ajuste incluyen todos los periodos observados, no excluyen arbitrariamente el primero.
