# Simulador de Calidad del Aire para Aulas Universitarias

Proyecto académico que simula un sistema de monitoreo de calidad del aire y control automático de ventilación.

La idea está pensada como prototipo inicial para una futura implementación física con sensores ambientales, un ESP32 y una etapa de potencia para accionar ventiladores o extractores.

## Funciones

- Simulación de concentración de CO₂.
- Simulación de temperatura.
- Simulación de humedad relativa.
- Simulación de PM2.5.
- Modificación de la cantidad de estudiantes.
- Umbral configurable de CO₂.
- Control automático de ventilación.
- Modo manual.
- Potencia variable del ventilador.
- Historial gráfico de CO₂.
- Registro de mediciones.
- Exportación de datos a CSV.

## Modelo simplificado

El simulador utiliza un modelo conceptual:

CO₂ siguiente =
CO₂ actual
+ generación por ocupantes
- renovación natural
- renovación forzada por ventilación
+ ruido

El modelo NO pretende sustituir un modelo físico validado de ventilación de edificios. Su objetivo es permitir desarrollar y demostrar la lógica de control antes de implementar el hardware.

## Estructura

```text
calidad_aire_aulas/
├── index.html
├── style.css
├── app.js
├── README.md
└── docs/
    └── arquitectura.md
```

## Ejecutar

No requiere instalar dependencias.

1. Descarga o clona el repositorio.
2. Abre `index.html` en un navegador.

También puede publicarse gratuitamente mediante GitHub Pages.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo.
2. Sube todos los archivos.
3. Abre `Settings`.
4. Ingresa a `Pages`.
5. En `Build and deployment`, selecciona `Deploy from a branch`.
6. Selecciona la rama `main` y la carpeta `/root`.
7. Guarda los cambios.

GitHub generará una dirección web para ejecutar el simulador.

## Posible implementación real

Una versión física podría reemplazar las variables simuladas por sensores como:

- CO₂: sensor NDIR.
- Temperatura y humedad: sensor ambiental digital.
- PM2.5: sensor óptico de partículas.
- Procesamiento: ESP32.
- Actuación: MOSFET, relé o controlador apropiado para el sistema de ventilación.
- Comunicación: Wi-Fi/MQTT/HTTP.
- Base de datos: Firebase, InfluxDB, PostgreSQL u otra plataforma.

## Arquitectura conceptual

```text
Sensores
   |
   v
 ESP32
   |
   +--> Filtrado
   |
   +--> Evaluación de calidad del aire
   |
   +--> Algoritmo de control
              |
              v
       Etapa de potencia
              |
              v
      Ventilador / extractor
              |
              v
         Nueva medición
```

## Uso académico

Este repositorio puede servir como:

- prueba de concepto;
- prototipo de interfaz;
- demostración de lógica de control;
- base para adquisición de datos reales;
- base para comparar ventilación manual y automática.

## Próxima etapa

La siguiente versión puede integrar un ESP32 real enviando datos mediante Wi-Fi y permitir que la misma interfaz muestre las mediciones obtenidas físicamente.
