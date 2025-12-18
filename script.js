// Sistema Principal VNOC
class VNOCSystem {
    constructor() {
        this.currentSection = 'dashboard';
        this.autoRefreshInterval = null;
        this.isLiveMode = true;
        this.notifications = [];
        this.lastUpdate = new Date();
        this.charts = {};
        
        this.init();
    }
    
    init() {
        // Inicializar directamente (el DOM ya está listo cuando se instancia la clase)
        this.setupNavigation();
        this.setupEventListeners();
        this.loadDashboard();
        this.startLiveUpdates();
        this.showWelcomeAlert();
        this.setupChartJS();
    }
    
    setupNavigation() {
        // Navegación principal
        const navLinks = document.querySelectorAll('.main-nav a');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                // Remover activo de todos
                navLinks.forEach(l => l.classList.remove('nav-active'));
                
                // Agregar activo al clickeado
                link.classList.add('nav-active');
                
                // Obtener el ID de la sección desde el href
                const href = link.getAttribute('href');
                const targetId = href ? href.substring(1) : 'dashboard';
                
                // Mostrar sección correspondiente
                this.showSection(targetId);
            });
        });
    }
    
    showSection(sectionId) {
        console.log('Mostrando sección:', sectionId);
        
        // Ocultar todas las secciones
        const allSections = document.querySelectorAll('.dashboard-section');
        allSections.forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none';
        });
        
        // Mostrar la sección seleccionada
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            targetSection.style.display = 'block';
            this.currentSection = sectionId;
            
            console.log('Sección activada:', sectionId);
            
            // Cargar contenido específico de la sección
            switch(sectionId) {
                case 'dashboard':
                    this.loadDashboard();
                    break;
                case 'network':
                    this.loadNetworkMap();
                    break;
                case 'devices':
                    this.loadAllDevices();
                    break;
                case 'monitoring':
                    this.loadMonitoring();
                    break;
                case 'logs':
                    this.loadLogs();
                    break;
                case 'reports':
                    this.loadReports();
                    break;
                case 'ai':
                    this.loadAIChat();
                    break;
            }
        } else {
            console.error('Sección no encontrada:', sectionId);
            // Si no se encuentra la sección, mostrar dashboard por defecto
            const dashboardSection = document.getElementById('dashboard');
            if (dashboardSection) {
                dashboardSection.classList.add('active');
                dashboardSection.style.display = 'block';
                this.currentSection = 'dashboard';
            }
        }
    }
    
    setupEventListeners() {
        // Botón de refresh
        document.getElementById('refreshDashboard')?.addEventListener('click', () => {
            this.refreshDashboard();
        });
        
        // Botón de notificaciones
        document.getElementById('notificationsBtn')?.addEventListener('click', () => {
            this.toggleNotifications();
        });
        
        // Botón de pantalla completa
        document.getElementById('fullscreenBtn')?.addEventListener('click', () => {
            this.toggleFullscreen();
        });
        
        // Botón de escaneo de red
        document.getElementById('scanNetwork')?.addEventListener('click', () => {
            this.scanNetwork();
        });
        
        // Botón de exportar logs
        document.getElementById('exportLogs')?.addEventListener('click', () => {
            this.exportLogs();
        });
        
        // Botón de cerrar notificaciones
        document.getElementById('closeNotifications')?.addEventListener('click', () => {
            this.closeNotifications();
        });
        
        // Botón de alerta emergente
        document.querySelector('.close-alert')?.addEventListener('click', () => {
            this.closeAlert();
        });
        
        // Time range selector
        document.getElementById('timeRange')?.addEventListener('change', (e) => {
            this.updateTimeRange(e.target.value);
        });
        
        // Quick action buttons
        document.querySelectorAll('.quick-action-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const question = btn.getAttribute('data-question');
                this.askAIQuestion(question);
            });
        });
        
        // Botón de pregunta rápida
        document.getElementById('sendQuickQuestion')?.addEventListener('click', () => {
            const question = document.getElementById('quickQuestion').value;
            if (question.trim()) {
                this.askAIQuestion(question);
                document.getElementById('quickQuestion').value = '';
            }
        });
        
        // Tecla Enter para pregunta rápida
        document.getElementById('quickQuestion')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const question = e.target.value;
                if (question.trim()) {
                    this.askAIQuestion(question);
                    e.target.value = '';
                }
            }
        });
        
        // Modal de dispositivo
        const deviceModal = document.getElementById('deviceModal');
        const closeDeviceModal = deviceModal.querySelector('.close-modal');
        
        closeDeviceModal.addEventListener('click', () => {
            deviceModal.style.display = 'none';
        });
        
        // Modal de alerta
        const alertModal = document.getElementById('alertModal');
        const closeAlertModal = alertModal.querySelector('.close-modal');
        
        closeAlertModal.addEventListener('click', () => {
            alertModal.style.display = 'none';
        });
        
        // Cerrar modales al hacer clic fuera
        window.addEventListener('click', (e) => {
            if (e.target === deviceModal) {
                deviceModal.style.display = 'none';
            }
            if (e.target === alertModal) {
                alertModal.style.display = 'none';
            }
        });
        
        // Botón de inicio de prueba gratuita
        document.getElementById('mainTrialBtn')?.addEventListener('click', () => {
            this.showTrialModal();
        });
    }
    
    setupChartJS() {
        // Configurar Chart.js global
        Chart.defaults.font.family = "'Inter', sans-serif";
        Chart.defaults.color = '#6b7280';
        Chart.defaults.borderColor = '#e5e7eb';
        
        // Inicializar gráficos
        this.initTrafficChart();
        this.initResourcesChart();
    }
    
    initTrafficChart() {
        const ctx = document.getElementById('trafficChart');
        if (!ctx) return;
        
        const context = ctx.getContext('2d');
        
        // Datos iniciales para tráfico de red
        const labels = Array.from({length: 30}, (_, i) => {
            const d = new Date();
            d.setMinutes(d.getMinutes() - (29 - i) * 2);
            return d.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
        });
        
        const inboundData = Array.from({length: 30}, () => 
            Math.floor(Math.random() * 80) + 20
        );
        
        const outboundData = Array.from({length: 30}, () => 
            Math.floor(Math.random() * 60) + 10
        );
        
        this.charts.traffic = new Chart(context, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Entrada (Mbps)',
                        data: inboundData,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Salida (Mbps)',
                        data: outboundData,
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y} Mbps`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Mbps'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            maxRotation: 0,
                            callback: function(value, index) {
                                return index % 5 === 0 ? this.getLabelForValue(value) : '';
                            }
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'nearest'
                }
            }
        });
        
        // Escuchar actualizaciones del data-simulator
        document.addEventListener('vnoc:metrics-update', (e) => {
            if (this.charts.traffic && e.detail && e.detail.metrics) {
                const metrics = e.detail.metrics;
                const dataset1 = this.charts.traffic.data.datasets[0];
                const dataset2 = this.charts.traffic.data.datasets[1];
                
                // Mover datos a la izquierda
                dataset1.data.shift();
                dataset2.data.shift();
                
                // Agregar nuevos datos del simulador
                dataset1.data.push(metrics.networkTraffic.inbound);
                dataset2.data.push(metrics.networkTraffic.outbound);
                
                // Actualizar labels
                const now = new Date();
                this.charts.traffic.data.labels.shift();
                this.charts.traffic.data.labels.push(now.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}));
                
                // Actualizar gráfico
                this.charts.traffic.update('none');
            }
        });
    }
    
    initResourcesChart() {
        const ctx = document.getElementById('resourcesChart');
        if (!ctx) return;
        
        const context = ctx.getContext('2d');
        
        // Datos iniciales para uso de recursos
        const labels = ['Server-01', 'Server-02', 'Server-03', 'Server-04', 'Server-05'];
        const cpuData = [65, 42, 85, 30, 75];
        const memoryData = [72, 55, 90, 40, 68];
        
        this.charts.resources = new Chart(context, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'CPU %',
                        data: cpuData,
                        backgroundColor: '#f59e0b',
                        borderColor: '#f59e0b',
                        borderWidth: 1
                    },
                    {
                        label: 'Memoria %',
                        data: memoryData,
                        backgroundColor: '#8b5cf6',
                        borderColor: '#8b5cf6',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y}%`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Uso %'
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
        
        // Escuchar actualizaciones del data-simulator
        document.addEventListener('vnoc:metrics-update', (e) => {
            if (this.charts.resources && e.detail && e.detail.metrics) {
                const metrics = e.detail.metrics;
                
                // Actualizar datos con variaciones aleatorias basadas en las métricas del simulador
                this.charts.resources.data.datasets[0].data = this.charts.resources.data.datasets[0].data.map(() => 
                    Math.floor(Math.random() * 40) + metrics.serverResources.cpu - 20
                );
                this.charts.resources.data.datasets[1].data = this.charts.resources.data.datasets[1].data.map(() => 
                    Math.floor(Math.random() * 40) + metrics.serverResources.memory - 20
                );
                
                // Actualizar gráfico
                this.charts.resources.update('none');
            }
        });
    }
    
    loadDashboard() {
        // Cargar métricas
        this.updateMetrics();
        
        // Cargar servidores críticos
        this.loadCriticalServers();
        
        // Cargar actividad reciente
        this.loadActivityFeed();
        
        // Actualizar tiempo de actualización
        this.updateTime();
    }
    
    updateMetrics() {
        // Métricas simuladas
        const metrics = {
            activeAlerts: 3,
            alertsCount: 12,
            totalDevices: 1542,
            openTickets: 5,
            ticketsToday: 24,
            uptime: 99.8
        };
        
        // Actualizar elementos del DOM
        document.getElementById('activeAlerts').textContent = metrics.activeAlerts;
        document.getElementById('alertsCount').textContent = metrics.alertsCount;
        document.getElementById('totalDevices').textContent = metrics.totalDevices.toLocaleString();
        document.getElementById('openTickets').textContent = metrics.openTickets;
        document.getElementById('ticketsToday').textContent = metrics.ticketsToday;
        
        // Animar cambios
        this.animateCounter('activeAlerts', metrics.activeAlerts);
        this.animateCounter('alertsCount', metrics.alertsCount);
    }
    
    animateCounter(elementId, targetValue) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        const currentValue = parseInt(element.textContent) || 0;
        const duration = 500; // ms
        const step = 20; // ms
        const totalSteps = duration / step;
        const increment = (targetValue - currentValue) / totalSteps;
        
        let currentStep = 0;
        let current = currentValue;
        
        const timer = setInterval(() => {
            current += increment;
            currentStep++;
            
            element.textContent = Math.round(current);
            
            if (currentStep >= totalSteps) {
                element.textContent = targetValue;
                clearInterval(timer);
            }
        }, step);
    }
    
    loadCriticalServers() {
        const servers = [
            { id: 1, name: 'DB-01 Principal', status: 'warning', cpu: 95, memory: 72, type: 'database' },
            { id: 2, name: 'WEB-01 Frontend', status: 'online', cpu: 45, memory: 55, type: 'web' },
            { id: 3, name: 'API-01 Gateway', status: 'online', cpu: 38, memory: 62, type: 'api' },
            { id: 4, name: 'FILE-01 Storage', status: 'offline', cpu: 0, memory: 0, type: 'storage' },
            { id: 5, name: 'BACKUP-01', status: 'online', cpu: 22, memory: 48, type: 'backup' }
        ];
        
        const container = document.getElementById('criticalServers');
        container.innerHTML = '';
        
        servers.forEach(server => {
            const serverItem = document.createElement('div');
            serverItem.className = 'server-item';
            serverItem.innerHTML = `
                <div class="server-icon">
                    <i class="fas fa-${server.type === 'database' ? 'database' : 
                                       server.type === 'web' ? 'globe' : 
                                       server.type === 'api' ? 'code' : 
                                       server.type === 'storage' ? 'hdd' : 'save'}"></i>
                </div>
                <div class="server-info">
                    <div class="server-name">${server.name}</div>
                    <div class="server-details">
                        <span>CPU: ${server.cpu}%</span>
                        <span>Mem: ${server.memory}%</span>
                    </div>
                </div>
                <span class="server-status ${server.status}">
                    ${server.status === 'online' ? '🟢 Online' : 
                     server.status === 'warning' ? '🟡 Advertencia' : '🔴 Offline'}
                </span>
            `;
            
            serverItem.addEventListener('click', () => {
                this.showDeviceModal(server);
            });
            
            container.appendChild(serverItem);
        });
    }
    
    loadActivityFeed() {
        const activities = [
            { time: '10:23', message: 'Servidor DB-01 reporta alto uso de CPU', user: 'Sistema' },
            { time: '10:15', message: 'Backup completado exitosamente', user: 'Tarea Automática' },
            { time: '09:45', message: 'Actualización de seguridad aplicada', user: 'Admin' },
            { time: '09:30', message: 'Nuevo dispositivo detectado en la red', user: 'Scanner' },
            { time: '09:15', message: 'Ticket #1045 resuelto', user: 'Técnico' }
        ];
        
        const container = document.getElementById('activityFeed');
        container.innerHTML = '';
        
        activities.forEach(activity => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            activityItem.innerHTML = `
                <div class="activity-time">${activity.time}</div>
                <div class="activity-content">
                    <div class="activity-message">${activity.message}</div>
                    <div class="activity-user">${activity.user}</div>
                </div>
            `;
            container.appendChild(activityItem);
        });
    }
    
    loadNetworkMap() {
        console.log('Cargando mapa de red...');
        
        // Cargar lista de dispositivos
        this.loadDevicesList();
        
        // Crear visualización simple del mapa de red
        const networkMapContainer = document.getElementById('networkMap');
        if (networkMapContainer) {
            networkMapContainer.innerHTML = `
                <div style="padding: 2rem; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center;">
                    <i class="fas fa-network-wired" style="font-size: 4rem; margin-bottom: 1rem; opacity: 0.9;"></i>
                    <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Mapa de Red Interactivo</h3>
                    <p style="opacity: 0.9; margin-bottom: 1rem;">Visualización de topología de red</p>
                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 1rem; width: 100%;">
                        <div style="background: rgba(255,255,255,0.2); padding: 1rem; border-radius: 8px;">
                            <div style="font-size: 2rem; font-weight: bold;">1,542</div>
                            <div style="font-size: 0.875rem; opacity: 0.9;">Dispositivos</div>
                        </div>
                        <div style="background: rgba(255,255,255,0.2); padding: 1rem; border-radius: 8px;">
                            <div style="font-size: 2rem; font-weight: bold;">98%</div>
                            <div style="font-size: 0.875rem; opacity: 0.9;">Online</div>
                        </div>
                        <div style="background: rgba(255,255,255,0.2); padding: 1rem; border-radius: 8px;">
                            <div style="font-size: 2rem; font-weight: bold;">15</div>
                            <div style="font-size: 0.875rem; opacity: 0.9;">Switches</div>
                        </div>
                    </div>
                </div>
            `;
        }
    }
    
    loadDevicesList() {
        const devices = [
            { id: 1, name: 'Core-Switch-01', type: 'switch', status: 'online', ip: '192.168.1.1', uptime: '45 días' },
            { id: 2, name: 'Core-Switch-02', type: 'switch', status: 'online', ip: '192.168.1.2', uptime: '45 días' },
            { id: 3, name: 'Router-Edge-01', type: 'router', status: 'online', ip: '192.168.1.254', uptime: '120 días' },
            { id: 4, name: 'Firewall-Main', type: 'firewall', status: 'online', ip: '192.168.1.253', uptime: '90 días' },
            { id: 5, name: 'Server-DB-01', type: 'server', status: 'warning', ip: '192.168.10.10', uptime: '30 días' },
            { id: 6, name: 'Server-WEB-01', type: 'server', status: 'online', ip: '192.168.10.20', uptime: '60 días' },
            { id: 7, name: 'Server-WEB-02', type: 'server', status: 'online', ip: '192.168.10.21', uptime: '60 días' },
            { id: 8, name: 'Server-API-01', type: 'server', status: 'online', ip: '192.168.10.30', uptime: '45 días' },
            { id: 9, name: 'Switch-Floor-1', type: 'switch', status: 'online', ip: '192.168.2.1', uptime: '180 días' },
            { id: 10, name: 'Switch-Floor-2', type: 'switch', status: 'online', ip: '192.168.2.2', uptime: '180 días' },
            { id: 11, name: 'AP-Office-01', type: 'switch', status: 'online', ip: '192.168.3.1', uptime: '90 días' },
            { id: 12, name: 'AP-Office-02', type: 'switch', status: 'online', ip: '192.168.3.2', uptime: '90 días' },
            { id: 13, name: 'Storage-NAS-01', type: 'server', status: 'online', ip: '192.168.10.50', uptime: '200 días' },
            { id: 14, name: 'Backup-Server', type: 'server', status: 'online', ip: '192.168.10.60', uptime: '150 días' },
            { id: 15, name: 'VPN-Gateway', type: 'router', status: 'online', ip: '192.168.1.100', uptime: '75 días' }
        ];
        
        const devicesList = document.getElementById('devicesList');
        if (!devicesList) return;
        
        devicesList.innerHTML = '';
        
        devices.forEach(device => {
            const deviceItem = document.createElement('div');
            deviceItem.className = 'device-list-item';
            deviceItem.innerHTML = `
                <div style="display: flex; align-items: center; gap: 1rem; padding: 1rem; background: var(--gray-50); border-radius: var(--radius-md); margin-bottom: 0.5rem; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='var(--gray-100)'" onmouseout="this.style.background='var(--gray-50)'">
                    <div style="width: 40px; height: 40px; background: ${device.status === 'online' ? 'var(--success)' : device.status === 'warning' ? 'var(--warning)' : 'var(--danger)'}; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; color: white;">
                        <i class="fas fa-${device.type === 'server' ? 'server' : device.type === 'router' ? 'network-wired' : device.type === 'firewall' ? 'shield-alt' : 'sitemap'}"></i>
                    </div>
                    <div style="flex: 1;">
                        <div style="font-weight: 600; color: var(--gray-900);">${device.name}</div>
                        <div style="font-size: 0.75rem; color: var(--gray-600);">${device.ip} • Uptime: ${device.uptime}</div>
                    </div>
                    <div style="padding: 0.25rem 0.75rem; background: ${device.status === 'online' ? 'var(--success)' : device.status === 'warning' ? 'var(--warning)' : 'var(--danger)'}; color: white; border-radius: var(--radius-sm); font-size: 0.75rem; font-weight: 600;">
                        ${device.status === 'online' ? '● Online' : device.status === 'warning' ? '⚠ Warning' : '● Offline'}
                    </div>
                </div>
            `;
            devicesList.appendChild(deviceItem);
        });
    }
    
    loadLogs() {
        console.log('Cargando logs del sistema...');
        
        const logsViewer = document.getElementById('logsViewer');
        if (!logsViewer) return;
        
        // Obtener logs del data-simulator si está disponible
        let logs = [];
        if (window.vnocDataSimulator) {
            logs = window.vnocDataSimulator.getLogs({ limit: 50 });
        } else {
            // Logs de ejemplo si el simulador no está disponible
            logs = this.generateSampleLogs();
        }
        
        // Renderizar logs
        logsViewer.innerHTML = '';
        
        logs.forEach(log => {
            const logItem = document.createElement('div');
            logItem.className = `log-entry log-${log.level}`;
            
            const levelColors = {
                info: '#3b82f6',
                warning: '#f59e0b',
                error: '#ef4444',
                critical: '#dc2626'
            };
            
            const levelIcons = {
                info: 'info-circle',
                warning: 'exclamation-triangle',
                error: 'times-circle',
                critical: 'exclamation-circle'
            };
            
            logItem.innerHTML = `
                <div style="display: flex; gap: 1rem; padding: 0.75rem; border-left: 3px solid ${levelColors[log.level] || '#6b7280'}; background: var(--gray-50); margin-bottom: 0.5rem; border-radius: var(--radius-md); font-family: 'Courier New', monospace; font-size: 0.875rem;">
                    <div style="color: ${levelColors[log.level] || '#6b7280'}; min-width: 80px; font-weight: 600;">
                        <i class="fas fa-${levelIcons[log.level] || 'circle'}"></i> ${log.level.toUpperCase()}
                    </div>
                    <div style="color: var(--gray-600); min-width: 140px;">
                        ${log.timestamp ? new Date(log.timestamp).toLocaleString() : new Date().toLocaleString()}
                    </div>
                    <div style="color: var(--gray-700); min-width: 100px; font-weight: 500;">
                        [${log.service || log.source || 'system'}]
                    </div>
                    <div style="flex: 1; color: var(--gray-900);">
                        ${log.message}
                    </div>
                </div>
            `;
            
            logsViewer.appendChild(logItem);
        });
        
        // Actualizar contador
        const logCount = document.getElementById('logCount');
        if (logCount) {
            logCount.textContent = logs.length;
        }
        
        // Escuchar actualizaciones de logs
        document.addEventListener('vnoc:logs-update', (e) => {
            if (e.detail && e.detail.logs) {
                this.updateLogsDisplay(e.detail.logs);
            }
        });
    }
    
    generateSampleLogs() {
        const levels = ['info', 'warning', 'error', 'critical'];
        const services = ['auth', 'api', 'database', 'cache', 'network'];
        const messages = [
            'Usuario autenticado exitosamente',
            'Conexión establecida',
            'Alto uso de recursos detectado',
            'Backup completado',
            'Error de conexión',
            'Servicio reiniciado',
            'Actualización aplicada',
            'Timeout en solicitud',
            'Cache limpiado',
            'Certificado renovado'
        ];
        
        const logs = [];
        for (let i = 0; i < 30; i++) {
            const minutesAgo = i * 2;
            logs.push({
                id: Date.now() + i,
                timestamp: new Date(Date.now() - minutesAgo * 60000),
                level: levels[Math.floor(Math.random() * levels.length)],
                service: services[Math.floor(Math.random() * services.length)],
                message: messages[Math.floor(Math.random() * messages.length)],
                source: `server-${Math.floor(Math.random() * 5) + 1}`
            });
        }
        
        return logs;
    }
    
    updateLogsDisplay(logs) {
        const logsViewer = document.getElementById('logsViewer');
        if (!logsViewer || this.currentSection !== 'logs') return;
        
        // Agregar solo los nuevos logs al principio
        logs.slice(0, 5).reverse().forEach(log => {
            const logItem = document.createElement('div');
            logItem.className = `log-entry log-${log.level}`;
            
            const levelColors = {
                info: '#3b82f6',
                warning: '#f59e0b',
                error: '#ef4444',
                critical: '#dc2626'
            };
            
            const levelIcons = {
                info: 'info-circle',
                warning: 'exclamation-triangle',
                error: 'times-circle',
                critical: 'exclamation-circle'
            };
            
            logItem.innerHTML = `
                <div style="display: flex; gap: 1rem; padding: 0.75rem; border-left: 3px solid ${levelColors[log.level] || '#6b7280'}; background: var(--gray-50); margin-bottom: 0.5rem; border-radius: var(--radius-md); font-family: 'Courier New', monospace; font-size: 0.875rem; animation: slideInRight 0.3s ease;">
                    <div style="color: ${levelColors[log.level] || '#6b7280'}; min-width: 80px; font-weight: 600;">
                        <i class="fas fa-${levelIcons[log.level] || 'circle'}"></i> ${log.level.toUpperCase()}
                    </div>
                    <div style="color: var(--gray-600); min-width: 140px;">
                        ${log.timestamp ? new Date(log.timestamp).toLocaleString() : new Date().toLocaleString()}
                    </div>
                    <div style="color: var(--gray-700); min-width: 100px; font-weight: 500;">
                        [${log.service || log.source || 'system'}]
                    </div>
                    <div style="flex: 1; color: var(--gray-900);">
                        ${log.message}
                    </div>
                </div>
            `;
            
            logsViewer.insertBefore(logItem, logsViewer.firstChild);
        });
        
        // Limitar a 50 logs visibles
        while (logsViewer.children.length > 50) {
            logsViewer.removeChild(logsViewer.lastChild);
        }
    }
    
    loadAIChat() {
        // Esta función será implementada en chat-ai.js
        console.log('Cargando chat de IA...');
    }
    
    refreshDashboard() {
        // Animar icono de refresh
        const refreshIcon = document.querySelector('#refreshDashboard i');
        refreshIcon.style.transform = 'rotate(360deg)';
        
        // Actualizar datos
        this.updateMetrics();
        this.loadCriticalServers();
        this.loadActivityFeed();
        this.updateTime();
        
        // Resetear animación
        setTimeout(() => {
            refreshIcon.style.transform = 'rotate(0deg)';
        }, 500);
        
        // Mostrar notificación
        this.showNotification('Dashboard actualizado', 'Todos los datos han sido actualizados.');
    }
    
    updateTime() {
        const now = new Date();
        this.lastUpdate = now;
        
        const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const dateString = now.toLocaleDateString();
        
        document.getElementById('updateTime').textContent = 
            `Actualizado: ${dateString} ${timeString}`;
    }
    
    startLiveUpdates() {
        // Actualizar cada 10 segundos
        this.autoRefreshInterval = setInterval(() => {
            if (this.isLiveMode && this.currentSection === 'dashboard') {
                this.updateLiveData();
            }
        }, 10000);
    }
    
    updateLiveData() {
        // Actualizar métricas con valores aleatorios
        const randomChange = Math.floor(Math.random() * 3) - 1;
        const currentAlerts = parseInt(document.getElementById('alertsCount').textContent);
        const newAlerts = Math.max(0, currentAlerts + randomChange);
        
        document.getElementById('alertsCount').textContent = newAlerts;
        
        // Simular cambios en el gráfico de tráfico
        if (this.charts.traffic) {
            const dataset1 = this.charts.traffic.data.datasets[0];
            const dataset2 = this.charts.traffic.data.datasets[1];
            
            // Mover datos a la izquierda
            dataset1.data.shift();
            dataset2.data.shift();
            
            // Agregar nuevos datos
            dataset1.data.push(Math.floor(Math.random() * 80) + 20);
            dataset2.data.push(Math.floor(Math.random() * 60) + 10);
            
            // Actualizar gráfico
            this.charts.traffic.update('none');
        }
        
        // Actualizar tiempo
        this.updateTime();
        
        // Simular alerta ocasional
        if (Math.random() > 0.7) {
            this.generateRandomAlert();
        }
    }
    
    generateRandomAlert() {
        const alerts = [
            { type: 'cpu', message: 'Alto uso de CPU detectado en servidor DB-01', severity: 'warning' },
            { type: 'memory', message: 'Uso de memoria crítico en servidor WEB-01', severity: 'danger' },
            { type: 'network', message: 'Latencia elevada en enlace principal', severity: 'warning' },
            { type: 'disk', message: 'Espacio en disco bajo en servidor de almacenamiento', severity: 'info' }
        ];
        
        const alert = alerts[Math.floor(Math.random() * alerts.length)];
        this.showAlert(alert.message, alert.severity);
        
        // Agregar a notificaciones
        this.addNotification(alert.message);
    }
    
    showAlert(message, severity = 'warning') {
        const alertOverlay = document.getElementById('alertOverlay');
        
        // Crear nueva alerta
        const alertCard = document.createElement('div');
        alertCard.className = `alert-card ${severity}`;
        alertCard.innerHTML = `
            <div class="alert-header">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>¡ALERTA ${severity.toUpperCase()}!</h3>
                <button class="close-alert">&times;</button>
            </div>
            <p>${message}</p>
            <div class="alert-actions">
                <button class="btn-small btn-primary">Ver detalles</button>
                <button class="btn-small btn-secondary">Silenciar</button>
            </div>
        `;
        
        // Configurar eventos
        alertCard.querySelector('.close-alert').addEventListener('click', () => {
            alertCard.remove();
        });
        
        alertCard.querySelector('.btn-primary').addEventListener('click', () => {
            this.showAlertDetails(message);
            alertCard.remove();
        });
        
        alertCard.querySelector('.btn-secondary').addEventListener('click', () => {
            this.silenceAlert();
            alertCard.remove();
        });
        
        // Agregar al overlay
        alertOverlay.appendChild(alertCard);
        
        // Auto-remover después de 10 segundos
        setTimeout(() => {
            if (alertCard.parentNode) {
                alertCard.remove();
            }
        }, 10000);
    }
    
    closeAlert() {
        const alertCard = document.querySelector('.alert-card');
        if (alertCard) {
            alertCard.remove();
        }
    }
    
    showAlertDetails(message) {
        const modal = document.getElementById('alertModal');
        const body = document.getElementById('alertModalBody');
        
        document.getElementById('alertModalTitle').textContent = 'Detalles de Alerta';
        body.innerHTML = `
            <div class="alert-details">
                <p><strong>Mensaje:</strong> ${message}</p>
                <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
                <p><strong>Severidad:</strong> <span class="status-badge warning">Media</span></p>
                <p><strong>Recomendación:</strong> Revisar configuración de recursos y considerar escalado horizontal.</p>
            </div>
        `;
        
        modal.style.display = 'block';
    }
    
    silenceAlert() {
        this.showNotification('Alerta silenciada', 'No recibirás notificaciones de esta alerta por 1 hora.');
    }
    
    addNotification(message) {
        const notification = {
            id: Date.now(),
            message: message,
            time: new Date(),
            read: false
        };
        
        this.notifications.unshift(notification);
        
        // Actualizar contador
        const unreadCount = this.notifications.filter(n => !n.read).length;
        document.getElementById('notificationsBtn').setAttribute('data-count', unreadCount);
    }
    
    toggleNotifications() {
        const sidebar = document.getElementById('notificationsSidebar');
        sidebar.classList.toggle('open');
        
        if (sidebar.classList.contains('open')) {
            this.loadNotifications();
        }
    }
    
    loadNotifications() {
        const container = document.getElementById('notificationsList');
        container.innerHTML = '';
        
        if (this.notifications.length === 0) {
            container.innerHTML = `
                <div class="no-notifications">
                    <i class="fas fa-bell-slash"></i>
                    <p>No hay notificaciones</p>
                </div>
            `;
            return;
        }
        
        this.notifications.forEach(notification => {
            const notificationItem = document.createElement('div');
            notificationItem.className = `notification-item ${notification.read ? 'read' : 'unread'}`;
            notificationItem.innerHTML = `
                <div class="notification-icon">
                    <i class="fas fa-${notification.read ? 'bell' : 'bell-on'}"></i>
                </div>
                <div class="notification-content">
                    <div class="notification-message">${notification.message}</div>
                    <div class="notification-time">
                        ${this.formatTimeAgo(notification.time)}
                    </div>
                </div>
                ${!notification.read ? '<div class="notification-dot"></div>' : ''}
            `;
            
            notificationItem.addEventListener('click', () => {
                notification.read = true;
                this.toggleNotifications();
                this.showAlertDetails(notification.message);
            });
            
            container.appendChild(notificationItem);
        });
        
        // Marcar todas como leídas
        this.notifications.forEach(n => n.read = true);
        document.getElementById('notificationsBtn').setAttribute('data-count', '0');
    }
    
    closeNotifications() {
        document.getElementById('notificationsSidebar').classList.remove('open');
    }
    
    formatTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);
        
        let interval = Math.floor(seconds / 31536000);
        if (interval >= 1) return `hace ${interval} año${interval > 1 ? 's' : ''}`;
        
        interval = Math.floor(seconds / 2592000);
        if (interval >= 1) return `hace ${interval} mes${interval > 1 ? 'es' : ''}`;
        
        interval = Math.floor(seconds / 86400);
        if (interval >= 1) return `hace ${interval} día${interval > 1 ? 's' : ''}`;
        
        interval = Math.floor(seconds / 3600);
        if (interval >= 1) return `hace ${interval} hora${interval > 1 ? 's' : ''}`;
        
        interval = Math.floor(seconds / 60);
        if (interval >= 1) return `hace ${interval} minuto${interval > 1 ? 's' : ''}`;
        
        return 'ahora mismo';
    }
    
    toggleFullscreen() {
        const elem = document.documentElement;
        
        if (!document.fullscreenElement) {
            elem.requestFullscreen().catch(err => {
                console.error(`Error al intentar entrar en pantalla completa: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    scanNetwork() {
        // Simular escaneo de red
        const scanBtn = document.getElementById('scanNetwork');
        const originalText = scanBtn.innerHTML;
        
        scanBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Escaneando...';
        scanBtn.disabled = true;
        
        setTimeout(() => {
            // Simular descubrimiento de dispositivos
            const newDevices = Math.floor(Math.random() * 5) + 1;
            
            scanBtn.innerHTML = originalText;
            scanBtn.disabled = false;
            
            this.showNotification(
                'Escaneo completado',
                `Se encontraron ${newDevices} nuevos dispositivos en la red.`
            );
            
            // Actualizar contador de dispositivos
            const currentDevices = parseInt(document.getElementById('totalDevices').textContent.replace(/,/g, ''));
            document.getElementById('totalDevices').textContent = (currentDevices + newDevices).toLocaleString();
            
        }, 2000);
    }
    
    exportLogs() {
        // Simular exportación de logs
        this.showNotification(
            'Exportación iniciada',
            'Los logs están siendo exportados. Recibirás un enlace de descarga cuando esté listo.'
        );
        
        setTimeout(() => {
            this.showNotification(
                'Exportación completada',
                'Los logs han sido exportados exitosamente. <a href="#" onclick="alert(\'Descarga simulada\')">Haz clic aquí para descargar</a>'
            );
        }, 1500);
    }
    
    updateTimeRange(range) {
        console.log(`Cambiando rango de tiempo a: ${range}`);
        
        // Aquí se actualizarían los gráficos según el rango seleccionado
        this.showNotification(
            'Rango actualizado',
            `Los datos ahora muestran el período: ${this.getTimeRangeLabel(range)}`
        );
    }
    
    getTimeRangeLabel(range) {
        const labels = {
            '1h': 'última hora',
            '24h': 'últimas 24 horas',
            '7d': 'últimos 7 días',
            '30d': 'últimos 30 días'
        };
        return labels[range] || range;
    }
    
    askAIQuestion(question) {
        // Esta función será implementada en chat-ai.js
        console.log(`Pregunta al AI: ${question}`);
        
        // Mostrar indicador de que la pregunta fue enviada
        this.showNotification(
            'Pregunta enviada',
            `"${question}" ha sido enviada al asistente de IA.`
        );
    }
    
    showDeviceModal(device) {
        const modal = document.getElementById('deviceModal');
        const modalName = document.getElementById('modalDeviceName');
        const modalStatus = document.getElementById('modalDeviceStatus');
        const modalDetails = document.getElementById('deviceDetails');
        
        modalName.textContent = device.name;
        modalStatus.textContent = device.status === 'online' ? 'Online' : 
                                 device.status === 'warning' ? 'Advertencia' : 'Offline';
        modalStatus.className = `device-status ${device.status}`;
        
        // Generar detalles del dispositivo
        const detailsHTML = `
            <div class="device-info-grid">
                <div class="info-item">
                    <label><i class="fas fa-microchip"></i> CPU</label>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${device.cpu}%"></div>
                    </div>
                    <span>${device.cpu}%</span>
                </div>
                <div class="info-item">
                    <label><i class="fas fa-memory"></i> Memoria</label>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${device.memory}%"></div>
                    </div>
                    <span>${device.memory}%</span>
                </div>
                <div class="info-item">
                    <label><i class="fas fa-hdd"></i> Almacenamiento</label>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.floor(Math.random() * 100)}%"></div>
                    </div>
                    <span>${Math.floor(Math.random() * 100)}%</span>
                </div>
                <div class="info-item">
                    <label><i class="fas fa-network-wired"></i> Red</label>
                    <span>${Math.floor(Math.random() * 900) + 100} Mbps</span>
                </div>
            </div>
            
            <div class="device-metrics">
                <h4>Métricas Detalladas</h4>
                <div class="metrics-table">
                    <div class="metric-row">
                        <span>Uptime</span>
                        <span>${Math.floor(Math.random() * 30) + 70} días</span>
                    </div>
                    <div class="metric-row">
                        <span>Temperatura</span>
                        <span>${Math.floor(Math.random() * 20) + 40}°C</span>
                    </div>
                    <div class="metric-row">
                        <span>Procesos Activos</span>
                        <span>${Math.floor(Math.random() * 200) + 50}</span>
                    </div>
                    <div class="metric-row">
                        <span>Último Reboot</span>
                        <span>Hace ${Math.floor(Math.random() * 7) + 1} días</span>
                    </div>
                </div>
            </div>
        `;
        
        modalDetails.innerHTML = detailsHTML;
        modal.style.display = 'block';
        
        // Configurar botones del modal
        document.getElementById('restartDevice').addEventListener('click', () => {
            this.restartDevice(device);
        });
        
        document.getElementById('diagnoseDevice').addEventListener('click', () => {
            this.diagnoseDevice(device);
        });
        
        document.getElementById('configureDevice').addEventListener('click', () => {
            this.configureDevice(device);
        });
    }
    
    restartDevice(device) {
        this.showNotification(
            'Reinicio programado',
            `El reinicio de ${device.name} ha sido programado y se ejecutará en 60 segundos.`
        );
        
        // Cerrar modal
        document.getElementById('deviceModal').style.display = 'none';
    }
    
    diagnoseDevice(device) {
        this.showNotification(
            'Diagnóstico iniciado',
            `El diagnóstico de ${device.name} está en progreso. Los resultados estarán disponibles en unos momentos.`
        );
        
        // Simular diagnóstico
        setTimeout(() => {
            const issues = [
                'No se encontraron problemas críticos.',
                'Se recomienda aumentar la memoria RAM.',
                'Se detectó fragmentación en el disco duro.',
                'El sistema operativo necesita actualizaciones de seguridad.'
            ];
            
            const randomIssue = issues[Math.floor(Math.random() * issues.length)];
            
            this.showNotification(
                'Diagnóstico completado',
                `Resultados para ${device.name}: ${randomIssue}`
            );
        }, 2000);
        
        // Cerrar modal
        document.getElementById('deviceModal').style.display = 'none';
    }
    
    configureDevice(device) {
        this.showNotification(
            'Configuración',
            `Redirigiendo a la página de configuración de ${device.name}...`
        );
        
        // En una implementación real, esto redirigiría a la configuración del dispositivo
        // Cerrar modal
        document.getElementById('deviceModal').style.display = 'none';
    }
    
    showWelcomeAlert() {
        // Mostrar alerta de bienvenida
        setTimeout(() => {
            this.showAlert(
                'Bienvenido al Sistema VNOC. Se han detectado 3 dispositivos críticos que requieren atención.',
                'info'
            );
        }, 1000);
    }
    
    showNotification(title, message) {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = 'notification-toast';
        notification.innerHTML = `
            <div class="notification-header">
                <h4>${title}</h4>
                <button class="close-notification">&times;</button>
            </div>
            <div class="notification-body">
                ${message}
            </div>
        `;
        
        // Estilos para la notificación
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            border-radius: var(--radius-lg);
            padding: 1rem;
            box-shadow: var(--shadow-xl);
            min-width: 300px;
            max-width: 400px;
            z-index: 1001;
            animation: slideInRight 0.3s ease;
            border-left: 4px solid var(--primary-500);
        `;
        
        // Agregar al body
        document.body.appendChild(notification);
        
        // Configurar cierre
        notification.querySelector('.close-notification').addEventListener('click', () => {
            notification.remove();
        });
        
        // Auto-remover después de 5 segundos
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);
    }
    
    showTrialModal() {
        this.showNotification(
            'Prueba Gratuita',
            'Para solicitar una prueba gratuita, por favor contacta a nuestro equipo de ventas a través del chat de asistencia.'
        );
    }
}

// Inicializar el sistema cuando se carga la página
window.addEventListener('DOMContentLoaded', () => {
    window.vnocSystem = new VNOCSystem();
});