// Simulador de Datos en Tiempo Real para VNOC
class VNOCDataSimulator {
    constructor(system) {
        this.system = system;
        this.metrics = {
            networkTraffic: { inbound: 450, outbound: 320 },
            serverResources: { cpu: 65, memory: 72, disk: 45 },
            applicationHealth: { uptime: 99.8, responseTime: 42, errorRate: 0.2 },
            security: { threatsBlocked: 1245, vulnerabilities: 3 },
            business: { activeUsers: 2450, transactions: 12500, revenue: 125000 }
        };
        
        this.logs = [];
        this.events = [];
        this.init();
    }
    
    init() {
        this.generateInitialLogs();
        this.startDataStream();
        this.startEventStream();
    }
    
    generateInitialLogs() {
        const logLevels = ['info', 'warning', 'error', 'critical'];
        const services = ['auth', 'api', 'database', 'cache', 'loadbalancer', 'storage'];
        const messages = [
            'Usuario autenticado exitosamente',
            'Conexión a base de datos establecida',
            'Cache hit ratio: 85%',
            'Alta carga detectada en servidor',
            'Backup completado exitosamente',
            'Intento de acceso no autorizado bloqueado',
            'Actualización de configuración aplicada',
            'Métrica por encima del umbral',
            'Servicio reiniciado exitosamente',
            'Error de conexión a servicio externo'
        ];
        
        // Generar 100 logs iniciales
        for (let i = 0; i < 100; i++) {
            const hoursAgo = Math.floor(Math.random() * 24);
            const minutesAgo = Math.floor(Math.random() * 60);
            const timestamp = new Date(Date.now() - hoursAgo * 3600000 - minutesAgo * 60000);
            
            const level = logLevels[Math.floor(Math.random() * logLevels.length)];
            const service = services[Math.floor(Math.random() * services.length)];
            const message = messages[Math.floor(Math.random() * messages.length)];
            
            this.logs.push({
                id: Date.now() + i,
                timestamp: timestamp,
                level: level,
                service: service,
                message: `${message} (${service})`,
                source: `server-${Math.floor(Math.random() * 10) + 1}`
            });
        }
        
        // Ordenar por timestamp (más reciente primero)
        this.logs.sort((a, b) => b.timestamp - a.timestamp);
    }
    
    startDataStream() {
        // Actualizar métricas cada 5 segundos
        setInterval(() => {
            this.updateMetrics();
        }, 5000);
    }
    
    startEventStream() {
        // Generar eventos aleatorios cada 2-10 segundos
        setInterval(() => {
            this.generateRandomEvent();
        }, 2000 + Math.random() * 8000);
    }
    
    updateMetrics() {
        // Simular fluctuaciones realistas en las métricas
        this.metrics.networkTraffic.inbound = this.fluctuate(this.metrics.networkTraffic.inbound, 50, 100, 800);
        this.metrics.networkTraffic.outbound = this.fluctuate(this.metrics.networkTraffic.outbound, 30, 80, 500);
        
        this.metrics.serverResources.cpu = this.fluctuate(this.metrics.serverResources.cpu, 5, 40, 90);
        this.metrics.serverResources.memory = this.fluctuate(this.metrics.serverResources.memory, 3, 60, 85);
        this.metrics.serverResources.disk = Math.min(100, this.metrics.serverResources.disk + 0.1);
        
        this.metrics.applicationHealth.responseTime = this.fluctuate(this.metrics.applicationHealth.responseTime, 5, 20, 100);
        this.metrics.applicationHealth.errorRate = this.fluctuate(this.metrics.applicationHealth.errorRate, 0.1, 0, 5);
        
        this.metrics.security.threatsBlocked += Math.floor(Math.random() * 10);
        
        this.metrics.business.activeUsers = this.fluctuate(this.metrics.business.activeUsers, 50, 2000, 3000);
        this.metrics.business.transactions += Math.floor(Math.random() * 100);
        this.metrics.business.revenue += Math.floor(Math.random() * 1000);
        
        // Disparar actualización de UI si es necesario
        this.dispatchMetricsUpdate();
    }
    
    fluctuate(value, maxChange, min = 0, max = 100) {
        const change = (Math.random() - 0.5) * 2 * maxChange;
        let newValue = value + change;
        
        // Mantener dentro de límites
        newValue = Math.max(min, Math.min(max, newValue));
        
        // Redondear a 1 decimal
        return Math.round(newValue * 10) / 10;
    }
    
    dispatchMetricsUpdate() {
        // Disparar evento personalizado para notificar cambios
        const event = new CustomEvent('vnoc:metrics-update', {
            detail: { metrics: this.metrics }
        });
        document.dispatchEvent(event);
    }
    
    generateRandomEvent() {
        const eventTypes = [
            {
                type: 'device_status_change',
                generate: () => ({
                    device: `server-${Math.floor(Math.random() * 10) + 1}`,
                    from: ['online', 'warning', 'offline'][Math.floor(Math.random() * 3)],
                    to: ['online', 'warning', 'offline'][Math.floor(Math.random() * 3)],
                    reason: ['maintenance', 'failure', 'recovery', 'update'][Math.floor(Math.random() * 4)]
                })
            },
            {
                type: 'alert_triggered',
                generate: () => ({
                    severity: ['info', 'warning', 'critical'][Math.floor(Math.random() * 3)],
                    metric: ['cpu', 'memory', 'disk', 'network'][Math.floor(Math.random() * 4)],
                    value: Math.floor(Math.random() * 100),
                    threshold: 80
                })
            },
            {
                type: 'backup_completed',
                generate: () => ({
                    size: `${Math.floor(Math.random() * 1000) + 100}GB`,
                    duration: `${Math.floor(Math.random() * 120) + 10} minutes`,
                    status: ['success', 'partial', 'failed'][Math.floor(Math.random() * 3)]
                })
            },
            {
                type: 'user_action',
                generate: () => ({
                    user: `user${Math.floor(Math.random() * 1000) + 1}`,
                    action: ['login', 'logout', 'file_upload', 'config_change'][Math.floor(Math.random() * 4)],
                    result: ['success', 'failed'][Math.floor(Math.random() * 2)]
                })
            }
        ];
        
        const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        const event = {
            id: Date.now(),
            type: eventType.type,
            timestamp: new Date(),
            data: eventType.generate()
        };
        
        this.events.unshift(event);
        
        // Mantener solo los últimos 100 eventos
        if (this.events.length > 100) {
            this.events.pop();
        }
        
        // Generar log correspondiente
        this.generateEventLog(event);
        
        // Disparar notificación para eventos importantes
        if (event.type === 'alert_triggered' && event.data.severity === 'critical') {
            this.dispatchAlertNotification(event);
        }
    }
    
    generateEventLog(event) {
        let message = '';
        let level = 'info';
        
        switch(event.type) {
            case 'device_status_change':
                message = `Dispositivo ${event.data.device} cambió de ${event.data.from} a ${event.data.to} (${event.data.reason})`;
                level = event.data.to === 'offline' ? 'error' : 
                       event.data.to === 'warning' ? 'warning' : 'info';
                break;
                
            case 'alert_triggered':
                message = `Alerta ${event.data.severity}: ${event.data.metric} al ${event.data.value}% (umbral: ${event.data.threshold}%)`;
                level = event.data.severity;
                break;
                
            case 'backup_completed':
                message = `Backup completado: ${event.data.size} en ${event.data.duration} - ${event.data.status}`;
                level = event.data.status === 'failed' ? 'error' : 
                       event.data.status === 'partial' ? 'warning' : 'info';
                break;
                
            case 'user_action':
                message = `Usuario ${event.data.user} ${event.data.action} - ${event.data.result}`;
                level = event.data.result === 'failed' ? 'warning' : 'info';
                break;
        }
        
        const log = {
            id: Date.now(),
            timestamp: new Date(),
            level: level,
            service: 'system',
            message: message,
            source: 'event-system'
        };
        
        this.logs.unshift(log);
        
        // Mantener solo los últimos 500 logs
        if (this.logs.length > 500) {
            this.logs.pop();
        }
        
        // Actualizar UI si está en la sección de logs
        this.dispatchLogUpdate();
    }
    
    dispatchLogUpdate() {
        const event = new CustomEvent('vnoc:logs-update', {
            detail: { logs: this.logs.slice(0, 50) } // Solo enviar los más recientes
        });
        document.dispatchEvent(event);
    }
    
    dispatchAlertNotification(event) {
        const notification = {
            title: 'Alerta Crítica Detectada',
            message: `Métrica ${event.data.metric} al ${event.data.value}%`,
            type: 'critical',
            timestamp: new Date()
        };
        
        const customEvent = new CustomEvent('vnoc:alert-notification', {
            detail: { notification }
        });
        document.dispatchEvent(customEvent);
    }
    
    // Métodos para obtener datos
    getMetrics() {
        return { ...this.metrics };
    }
    
    getLogs(filter = {}) {
        let filteredLogs = [...this.logs];
        
        if (filter.level && filter.level !== 'all') {
            filteredLogs = filteredLogs.filter(log => log.level === filter.level);
        }
        
        if (filter.service && filter.service !== 'all') {
            filteredLogs = filteredLogs.filter(log => log.service === filter.service);
        }
        
        if (filter.startDate && filter.endDate) {
            const start = new Date(filter.startDate);
            const end = new Date(filter.endDate);
            filteredLogs = filteredLogs.filter(log => 
                log.timestamp >= start && log.timestamp <= end
            );
        }
        
        if (filter.search) {
            const searchTerm = filter.search.toLowerCase();
            filteredLogs = filteredLogs.filter(log =>
                log.message.toLowerCase().includes(searchTerm) ||
                log.source.toLowerCase().includes(searchTerm)
            );
        }
        
        return filteredLogs.slice(0, filter.limit || 100);
    }
    
    getEvents(limit = 20) {
        return this.events.slice(0, limit);
    }
    
    // Métodos para simulación interactiva
    simulateNetworkOutage(duration = 30000) {
        const outageEvent = {
            id: Date.now(),
            type: 'network_outage',
            timestamp: new Date(),
            data: {
                severity: 'critical',
                affected: ['server-1', 'server-2', 'server-3'],
                estimatedRecovery: new Date(Date.now() + duration)
            }
        };
        
        this.events.unshift(outageEvent);
        
        // Generar logs de outage
        for (let i = 0; i < 5; i++) {
            this.generateEventLog({
                type: 'device_status_change',
                data: {
                    device: outageEvent.data.affected[i % 3],
                    from: 'online',
                    to: 'offline',
                    reason: 'network_outage'
                }
            });
        }
        
        // Notificar
        this.dispatchAlertNotification({
            type: 'alert_triggered',
            data: {
                severity: 'critical',
                metric: 'network',
                value: 0,
                threshold: 10
            }
        });
        
        // Simular recuperación después de la duración
        setTimeout(() => {
            this.simulateNetworkRecovery();
        }, duration);
        
        return outageEvent;
    }
    
    simulateNetworkRecovery() {
        const recoveryEvent = {
            id: Date.now(),
            type: 'network_recovery',
            timestamp: new Date(),
            data: {
                affected: ['server-1', 'server-2', 'server-3'],
                recoveryTime: new Date()
            }
        };
        
        this.events.unshift(recoveryEvent);
        
        // Generar logs de recuperación
        for (let i = 0; i < 5; i++) {
            this.generateEventLog({
                type: 'device_status_change',
                data: {
                    device: recoveryEvent.data.affected[i % 3],
                    from: 'offline',
                    to: 'online',
                    reason: 'recovery'
                }
            });
        }
        
        // Notificar recuperación
        const notification = {
            title: 'Red Recuperada',
            message: 'Todos los servidores están de vuelta en línea',
            type: 'success',
            timestamp: new Date()
        };
        
        const customEvent = new CustomEvent('vnoc:recovery-notification', {
            detail: { notification }
        });
        document.dispatchEvent(customEvent);
    }
    
    simulateSecurityBreach() {
        const breachEvent = {
            id: Date.now(),
            type: 'security_breach',
            timestamp: new Date(),
            data: {
                severity: 'critical',
                source: 'external',
                target: 'web-server',
                action: 'blocked'
            }
        };
        
        this.events.unshift(breachEvent);
        
        // Generar logs de seguridad
        for (let i = 0; i < 10; i++) {
            this.generateEventLog({
                type: 'alert_triggered',
                data: {
                    severity: i < 3 ? 'critical' : 'warning',
                    metric: 'security',
                    value: 100,
                    threshold: 80
                }
            });
        }
        
        // Incrementar contador de amenazas bloqueadas
        this.metrics.security.threatsBlocked += 50;
        
        // Notificar
        this.dispatchAlertNotification({
            type: 'alert_triggered',
            data: {
                severity: 'critical',
                metric: 'security',
                value: 100,
                threshold: 80
            }
        });
        
        return breachEvent;
    }
    
    // Métodos para generación de datos de demo
    generateDemoData() {
        return {
            metrics: this.getMetrics(),
            logs: this.getLogs({ limit: 20 }),
            events: this.getEvents(10),
            summary: {
                totalDevices: 1542,
                onlineDevices: 1510,
                activeAlerts: 3,
                resolvedToday: 24,
                uptime: 99.8
            }
        };
    }
}

// Inicializar cuando el DOM esté listo
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        window.vnocDataSimulator = new VNOCDataSimulator(window.vnocSystem);
        
        // Exponer métodos para demostración
        window.demoSimulations = {
            networkOutage: (duration) => window.vnocDataSimulator.simulateNetworkOutage(duration),
            securityBreach: () => window.vnocDataSimulator.simulateSecurityBreach(),
            getDemoData: () => window.vnocDataSimulator.generateDemoData()
        };
    });
}