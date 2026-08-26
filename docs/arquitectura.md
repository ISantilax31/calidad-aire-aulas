# Arquitectura propuesta

## 1. Capa de sensado

Variables consideradas:

- CO₂
- temperatura
- humedad relativa
- PM2.5

En la simulación estas señales se generan mediante un modelo dinámico simplificado.

## 2. Procesamiento

En una implementación física, el ESP32 realizaría:

1. lectura periódica de sensores;
2. filtrado de ruido;
3. validación de mediciones;
4. comparación con valores de referencia;
5. cálculo de la acción de control.

## 3. Control

La versión inicial utiliza un controlador por regiones.

Ejemplo conceptual:

- CO₂ muy por debajo del umbral: ventilador apagado.
- CO₂ cerca del umbral: ventilación preventiva.
- CO₂ por encima del umbral: potencia proporcional al exceso.
- CO₂ muy alto: ventilación cercana al 100 %.

Una futura tesis puede comparar este método con:

- control ON/OFF;
- control con histéresis;
- control proporcional;
- PID;
- lógica difusa.

## 4. Actuación

La salida del controlador representa la potencia de ventilación entre 0 y 100 %.

En hardware puede traducirse a:

- PWM;
- control de velocidad;
- activación de extractores;
- apertura de compuertas motorizadas.

## 5. Registro

La interfaz registra:

- tiempo;
- CO₂;
- temperatura;
- humedad;
- PM2.5;
- potencia de ventilación.

Estos datos permiten posteriormente calcular métricas de desempeño.

## 6. Variables para evaluación experimental

Para una investigación podrían compararse dos escenarios:

### Ventilación manual

El usuario controla directamente la ventilación.

### Ventilación automática

El sistema modifica la ventilación según las mediciones.

Posibles indicadores:

- concentración media de CO₂;
- tiempo por encima del límite seleccionado;
- concentración máxima;
- tiempo de recuperación;
- porcentaje medio de activación del ventilador;
- consumo energético estimado.

## 7. Evolución del proyecto

Versión 1:
Simulación web.

Versión 2:
ESP32 + sensores reales.

Versión 3:
Base de datos y dashboard web.

Versión 4:
Control optimizado y comparación experimental.
