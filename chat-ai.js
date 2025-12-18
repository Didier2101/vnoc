// Módulo de Chat con IA para VNOC
class VNOCAI {
    constructor(system) {
        this.system = system;
        this.messages = [];
        this.isTyping = false;
        this.conversationHistory = [];
        this.init();
    }
    
    init() {
        this.loadWelcomeMessage();
        this.setupEventListeners();
        this.setupQuickActions();
        this.loadConversationHistory();
    }
    
    loadWelcomeMessage() {
        const welcomeMessage = {
            type: 'ai',
            content: `¡Hola! Soy tu asistente de IA de VNOC. Estoy aquí para ayudarte con:
            
1. **Monitoreo en tiempo real** - Estado de red, servidores, servicios
2. **Análisis predictivo** - Detección de problemas antes que ocurran
3. **Optimización** - Recomendaciones para mejorar rendimiento
4. **Reportes** - Generación automática de reportes ejecutivos
5. **Diagnóstico** - Análisis de logs y troubleshooting

¿En qué puedo ayudarte hoy?`,
            timestamp: new Date()
        };
        
        this.messages.push(welcomeMessage);
        this.renderMessages();
    }
    
    setupEventListeners() {
        // Envío de mensajes
        const sendBtn = document.getElementById('sendMessage');
        const input = document.getElementById('aiMessageInput');
        
        if (sendBtn && input) {
            sendBtn.addEventListener('click', () => {
                this.sendMessage();
            });
            
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
            
            // Auto-expand textarea
            input.addEventListener('input', function() {
                this.style.height = 'auto';
                this.style.height = Math.min(this.scrollHeight, 120) + 'px';
            });
        }
        
        // Botones de acción rápida
        document.querySelectorAll('.suggestion-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const question = e.currentTarget.getAttribute('data-question');
                this.sendUserMessage(question);
            });
        });
        
        // Herramientas de análisis
        document.querySelectorAll('.tool-card').forEach(tool => {
            tool.addEventListener('click', (e) => {
                const action = e.currentTarget.getAttribute('data-action');
                this.handleToolAction(action);
            });
        });
    }
    
    setupQuickActions() {
        // Configurar acciones rápidas del dashboard
        const quickActions = document.querySelectorAll('.quick-action-btn');
        quickActions.forEach(action => {
            action.addEventListener('click', () => {
                const question = action.getAttribute('data-question');
                this.sendUserMessage(question);
                
                // Navegar a la sección de IA si no está ahí
                if (window.vnocSystem.currentSection !== 'ai') {
                    window.vnocSystem.showSection('ai');
                }
            });
        });
    }
    
    sendMessage() {
        const input = document.getElementById('aiMessageInput');
        const message = input.value.trim();
        
        if (!message) return;
        
        this.sendUserMessage(message);
        input.value = '';
        input.style.height = 'auto';
    }
    
    sendUserMessage(content) {
        const userMessage = {
            type: 'user',
            content: content,
            timestamp: new Date()
        };
        
        this.messages.push(userMessage);
        this.renderMessages();
        
        // Simular respuesta de IA después de un delay
        this.simulateAIResponse(content);
    }
    
    simulateAIResponse(userMessage) {
        this.showTypingIndicator();
        
        // Simular tiempo de procesamiento
        setTimeout(() => {
            this.hideTypingIndicator();
            
            const response = this.generateAIResponse(userMessage);
            const aiMessage = {
                type: 'ai',
                content: response,
                timestamp: new Date()
            };
            
            this.messages.push(aiMessage);
            this.renderMessages();
            
            // Guardar en historial
            this.saveToHistory(userMessage, response);
        }, 1000 + Math.random() * 2000);
    }
    
    generateAIResponse(userMessage) {
        const lowerMessage = userMessage.toLowerCase();
        
        // Respuestas predefinidas basadas en palabras clave
        if (lowerMessage.includes('estado') && lowerMessage.includes('red')) {
            return this.generateNetworkStatusResponse();
        } else if (lowerMessage.includes('servidor') || lowerMessage.includes('server')) {
            return this.generateServerStatusResponse();
        } else if (lowerMessage.includes('alerta') || lowerMessage.includes('problema')) {
            return this.generateAlertsResponse();
        } else if (lowerMessage.includes('optimizar') || lowerMessage.includes('rendimiento')) {
            return this.generateOptimizationResponse();
        } else if (lowerMessage.includes('reporte') || lowerMessage.includes('informe')) {
            return this.generateReportResponse();
        } else if (lowerMessage.includes('log') || lowerMessage.includes('error')) {
            return this.generateLogAnalysisResponse();
        } else if (lowerMessage.includes('predic') || lowerMessage.includes('futuro')) {
            return this.generatePredictionResponse();
        } else {
            return this.generateGeneralResponse();
        }
    }
    
    generateNetworkStatusResponse() {
        const uptime = 99.8;
        const activeDevices = 1542;
        const bandwidth = '2.4 Gbps';
        
        return `## Estado Actual de la Red 📊

**✅ Salud General:** Excelente
**📈 Uptime:** ${uptime}%
**🖥️ Dispositivos Activos:** ${activeDevices.toLocaleString()}
**🌐 Ancho de Banda:** ${bandwidth}

**🔍 Hallazgos:**
1. Latencia dentro de rangos normales (< 50ms)
2. No hay congestiones detectadas
3. Todos los enlaces principales operativos
4. Uso de ancho de banda: 65% promedio

**🎯 Recomendaciones:**
- Considerar agregar redundancia en enlace principal
- Programar mantenimiento preventivo para próximo fin de semana
- Revisar configuración QoS para priorizar tráfico crítico

¿Te gustaría ver algún métrica específica o generar un reporte detallado?`;
    }
    
    generateServerStatusResponse() {
        return `## Estado de Servidores 🖥️

**📊 Resumen:**
• **15** servidores en producción
• **12** operando normalmente (80%)
• **2** con advertencias (13%)
• **1** fuera de línea (7%)

**⚠️ Atención Requerida:**
1. **DB-01** - Uso de CPU al 95% ⚠️
   *Recomendación: Escalar recursos o optimizar queries*

2. **FILE-01** - Fuera de línea 🔴
   *Recomendación: Verificar conexión y reiniciar servicio*

3. **WEB-03** - Memoria al 88% 🟡
   *Recomendación: Aumentar memoria o optimizar aplicación*

**✅ Servidores Estables:**
• API-01, API-02, API-03
• CACHE-01, CACHE-02
• LB-01, LB-02

¿Quieres que ejecute un diagnóstico en algún servidor específico o vea logs detallados?`;
    }
    
    generateAlertsResponse() {
        return `## Alertas Activas 🚨

**📈 Estadísticas Hoy:**
• **12** alertas totales
• **3** activas actualmente
• **9** resueltas
• **85%** tasa de resolución

**🔴 Críticas (1):**
1. **DB-01** - CPU al 95% durante 15 minutos
   *Impacto: Posible lentitud en aplicaciones*
   *Acción: Escalado automático activado*

**🟡 Advertencias (2):**
1. **Disco /var** al 85% en WEB-01
2. **Latencia elevada** en enlace BGP-02

**📊 Tendencias:**
• Alertas reducidas en 40% vs semana pasada
• Tiempo medio de resolución: 45 minutos
• 95% de alertas resueltas dentro de SLA

**🤖 Acciones Automáticas:**
- Se creó ticket #1047 para DB-01
- Notificación enviada al equipo de base de datos
- Backup incrementales activados

¿Quieres que silencie alguna alerta o notifique al equipo específico?`;
    }
    
    generateOptimizationResponse() {
        return `## Recomendaciones de Optimización ⚡

**💾 Recursos Subutilizados:**
1. **Servidor DEV-01** - CPU al 15%
   *Recomendación: Consolidar cargas de trabajo*

2. **Almacenamiento Tier-2** - 40% de uso
   *Recomendación: Migrar datos fríos a almacenamiento más económico*

**🚀 Oportunidades de Mejora:**
1. **Cache de Base de Datos**
   *Actual: 2GB | Recomendado: 8GB*
   *Impacto esperado: +30% rendimiento queries*

2. **Balanceo de Carga**
   *Configurar reglas más inteligentes*
   *Impacto esperado: Mejor distribución de tráfico*

3. **Compresión de Logs**
   *Ahorro estimado: 60% espacio en disco*
   *Implementación: Script automático nightly*

**📈 Métricas Clave a Monitorear:**
- Tiempo de respuesta p95
- Uso de recursos por servicio
- Costo por transacción

**🛠️ Acciones Inmediatas:**
1. Ejecutar limpieza de logs antiguos
2. Ajustar parámetros de cache
3. Revisar políticas de retención

¿Quieres que implemente alguna de estas optimizaciones o genere un plan detallado?`;
    }
    
    generateReportResponse() {
        return `## Generación de Reportes 📋

**📊 Tipos de Reportes Disponibles:**

1. **Ejecutivo Diario**
   *Métricas clave, uptime, incidentes*
   *Tiempo generación: 2 minutos*

2. **Técnico Semanal**
   *Rendimiento detallado, tendencias, capacidades*
   *Tiempo generación: 5 minutos*

3. **Análisis de Costos**
   *Uso de recursos, optimizaciones, ROI*
   *Tiempo generación: 3 minutos*

4. **Cumplimiento SLA**
   *Métricas vs acuerdos, áreas de mejora*
   *Tiempo generación: 4 minutos*

**🚀 Generación Automática:**
- Puedo programar reportes recurrentes
- Envío automático por email
- Integración con Slack/Teams
- Formatos: PDF, Excel, HTML

**🔍 Personalización:**
- Seleccionar métricas específicas
- Definir períodos personalizados
- Incluir análisis comparativos
- Agregar comentarios del equipo

**🤖 Acción Rápida:**
Para generar un reporte, dime:
1. ¿Qué tipo de reporte necesitas?
2. ¿Para qué período?
3. ¿Quiénes deben recibirlo?

¿Te gustaría generar algún reporte ahora o prefieres programarlo para después?`;
    }
    
    generateLogAnalysisResponse() {
        return `## Análisis de Logs 🔍

**📊 Resumen de Actividad:**
- **24,857** entradas en las últimas 24 horas
- **98.7%** logs informativos
- **1.2%** warnings
- **0.1%** errores

**⚠️ Patrones Detectados:**

1. **Acceso No Autorizado**
   *Frecuencia: 3 intentos/hora*
   *Origen: IP 192.168.1.105*
   *Recomendación: Bloquear IP y revisar políticas*

2. **Timeout de Conexión**
   *Servicio: API de Autenticación*
   *Hora pico: 14:00-16:00*
   *Recomendación: Aumentar timeout a 30s*

3. **Espacio en Disco**
   *Directorio: /var/log*
   *Crecimiento: 2GB/día*
   *Recomendación: Implementar rotación agresiva*

**🔧 Herramientas de Análisis:**
- Búsqueda en tiempo real
- Filtros avanzados por severidad
- Correlación de eventos
- Alertas basadas en patrones

**📈 Tendencias:**
- Errores reducidos en 25% vs mes pasado
- Mejor tiempo de respuesta en logs críticos
- 99.9% de logs procesados en < 100ms

**🤖 Acciones Automáticas:**
- Limpieza programada de logs antiguos
- Compresión de logs de más de 7 días
- Alertas para patrones sospechosos

¿Quieres analizar logs específicos o configurar nuevas alertas basadas en patrones?`;
    }
    
    generatePredictionResponse() {
        return `## Predicciones y Análisis Predictivo 🔮

**📈 Pronóstico para Próximas 72 Horas:**

**1. Uso de Recursos:**
   *CPU: Pico de 85% el jueves a las 15:00*
   *Memoria: Estable alrededor del 70%*
   *Almacenamiento: +5% crecimiento diario*

**2. Alertas Esperadas:**
   *Probables: 8-12 alertas*
   *Críticas: 1-2 (relacionadas con backup)*
   *Resolución: 90% dentro de SLA*

**3. Tráfico de Red:**
   *Pico: 2.8 Gbps el viernes por la tarde*
   *Recomendación: Verificar capacidad de enlaces*

**⚠️ Riesgos Identificados:**

1. **Capacidad de Almacenamiento**
   *Disponible: 15%*
   *Crítico en: 6 días*
   *Acción: Ordenar expansión inmediata*

2. **Certificados SSL**
   *Expiración: 2 certificados en 7 días*
   *Acción: Renovación automática programada*

3. **Carga de Backup**
   *Tiempo actual: 4 horas*
   *Estimado en 3 días: 5 horas*
   *Acción: Optimizar proceso de backup*

**🎯 Recomendaciones Proactivas:**

1. **Escalar Anticipadamente**
   *Aumentar recursos de DB-01 hoy*
   *Impacto: Evitar degradación de servicio*

2. **Mantenimiento Programado**
   *Viernes 2:00 AM - 4:00 AM*
   *Ventana ideal según patrones de uso*

3. **Pruebas de Recuperación**
   *Ejecutar este fin de semana*
   *Verificar tiempos de recuperación*

**📊 Confianza del Modelo: 92%**

¿Quieres que ejecute alguna acción preventiva o monitoree alguna métrica específica?`;
    }
    
    generateGeneralResponse() {
        const responses = [
            `Entiendo tu pregunta. Como asistente de VNOC, puedo ayudarte mejor si me especificas qué área te interesa:
            
1. **Monitoreo** - Estado actual del sistema
2. **Alertas** - Problemas activos y resueltos
3. **Optimización** - Mejoras de rendimiento
4. **Reportes** - Generación de documentación
5. **Predicción** - Análisis futuro

¿En cuál de estas áreas puedo asistirte?`,

            `¡Excelente pregunta! Para darte la respuesta más precisa, necesito un poco más de contexto:

• ¿Estás experimentando algún problema específico?
• ¿Necesitas información para una reunión o reporte?
• ¿Buscas optimizar algún aspecto del sistema?

Por ejemplo, podrías preguntarme:
"¿Cómo está el rendimiento de la base de datos?"
"Muéstrame las alertas críticas de hoy"
"Genera un reporte de uptime del último mes"

¿En qué puedo enfocar mi ayuda?`,

            `Como asistente de IA especializado en monitoreo de infraestructura, tengo acceso a datos en tiempo real y análisis predictivo. 

**Mis capacidades incluyen:**
✅ Análisis de rendimiento en tiempo real
✅ Detección de anomalías y problemas
✅ Recomendaciones de optimización
✅ Generación de reportes automáticos
✅ Predicción de capacidades futuras

**Para ayudarte mejor, puedes:**
1. Hacerme preguntas específicas sobre tu infraestructura
2. Pedirme que analice logs o métricas específicas
3. Solicitar recomendaciones de optimización
4. Pedir reportes ejecutivos o técnicos

¿Cuál es tu principal preocupación o objetivo en este momento?`
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }
    
    handleToolAction(action) {
        let message = '';
        
        switch(action) {
            case 'analyzeTraffic':
                message = 'Analiza el tráfico de red y detecta anomalías';
                break;
            case 'predictIssues':
                message = 'Predice posibles problemas futuros basados en tendencias';
                break;
            case 'optimizeResources':
                message = 'Optimiza el uso de recursos y sugiere mejoras';
                break;
            case 'generateReport':
                message = 'Genera un reporte ejecutivo del estado del sistema';
                break;
        }
        
        if (message) {
            this.sendUserMessage(message);
        }
    }
    
    showTypingIndicator() {
        this.isTyping = true;
        
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;
        
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'message ai typing';
        typingIndicator.id = 'typing-indicator';
        typingIndicator.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-bubble">
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(typingIndicator);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    hideTypingIndicator() {
        this.isTyping = false;
        
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }
    
    renderMessages() {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;
        
        // Limpiar solo si no hay indicador de typing
        if (!this.isTyping) {
            chatMessages.innerHTML = '';
        } else {
            // Remover typing indicator temporalmente
            const typingIndicator = document.getElementById('typing-indicator');
            if (typingIndicator) {
                typingIndicator.remove();
            }
        }
        
        // Renderizar todos los mensajes
        this.messages.forEach((message, index) => {
            const messageElement = this.createMessageElement(message, index);
            chatMessages.appendChild(messageElement);
        });
        
        // Restaurar typing indicator si estaba activo
        if (this.isTyping) {
            this.showTypingIndicator();
        }
        
        // Scroll al final
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    createMessageElement(message, index) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.type}`;
        
        const timeString = message.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        if (message.type === 'user') {
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="message-content">
                    <div class="message-bubble">
                        <div class="message-text">${this.formatMessage(message.content)}</div>
                    </div>
                    <div class="message-time">${timeString}</div>
                </div>
            `;
        } else {
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <i class="fas fa-robot"></i>
                </div>
                <div class="message-content">
                    <div class="message-bubble">
                        <div class="message-text">${this.formatMessage(message.content)}</div>
                    </div>
                    <div class="message-time">${timeString}</div>
                </div>
            `;
        }
        
        return messageDiv;
    }
    
    formatMessage(content) {
        // Convertir markdown básico a HTML
        let formatted = content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n\n/g, '<br><br>')
            .replace(/\n/g, '<br>');
        
        // Detectar listas
        formatted = formatted.replace(/^(\d+\.\s.*)$/gm, '<li>$1</li>');
        if (formatted.includes('<li>')) {
            formatted = formatted.replace(/(<li>.*<\/li>)/s, '<ol>$1</ol>');
        }
        
        return formatted;
    }
    
    saveToHistory(userMessage, aiResponse) {
        this.conversationHistory.push({
            user: userMessage,
            ai: aiResponse,
            timestamp: new Date()
        });
        
        // Guardar en localStorage (limitado a últimas 50 conversaciones)
        if (this.conversationHistory.length > 50) {
            this.conversationHistory.shift();
        }
        
        localStorage.setItem('vnoc-conversation-history', 
            JSON.stringify(this.conversationHistory));
    }
    
    loadConversationHistory() {
        try {
            const saved = localStorage.getItem('vnoc-conversation-history');
            if (saved) {
                this.conversationHistory = JSON.parse(saved);
            }
        } catch (e) {
            console.error('Error loading conversation history:', e);
        }
    }
}

// Inicializar cuando el DOM esté listo
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        if (window.vnocSystem) {
            window.vnocAI = new VNOCAI(window.vnocSystem);
        }
    });
}