// Módulo de Mapa de Red para VNOC
class VNOCNetworkMap {
    constructor(system) {
        this.system = system;
        this.map = null;
        this.devices = [];
        this.connections = [];
        this.selectedDevice = null;
        this.init();
    }
    
    init() {
        this.loadDevices();
        this.setupEventListeners();
        this.initMap();
    }
    
    loadDevices() {
        // Dispositivos de ejemplo
        this.devices = [
            { id: 1, name: 'Router Principal', type: 'router', ip: '192.168.1.1', status: 'online', x: 400, y: 200 },
            { id: 2, name: 'Switch Core', type: 'switch', ip: '192.168.1.2', status: 'online', x: 300, y: 300 },
            { id: 3, name: 'Switch Piso 1', type: 'switch', ip: '192.168.1.3', status: 'online', x: 200, y: 400 },
            { id: 4, name: 'Switch Piso 2', type: 'switch', ip: '192.168.1.4', status: 'warning', x: 400, y: 400 },
            { id: 5, name: 'Firewall', type: 'firewall', ip: '192.168.1.5', status: 'online', x: 500, y: 300 },
            { id: 6, name: 'Servidor Web', type: 'server', ip: '192.168.1.10', status: 'online', x: 200, y: 200 },
            { id: 7, name: 'Servidor BD', type: 'server', ip: '192.168.1.11', status: 'warning', x: 300, y: 100 },
            { id: 8, name: 'Servidor Archivos', type: 'server', ip: '192.168.1.12', status: 'offline', x: 500, y: 100 },
            { id: 9, name: 'AP WiFi Principal', type: 'ap', ip: '192.168.1.20', status: 'online', x: 100, y: 300 },
            { id: 10, name: 'Cámara Seguridad', type: 'camera', ip: '192.168.1.30', status: 'online', x: 600, y: 400 }
        ];
        
        // Conexiones de ejemplo
        this.connections = [
            { from: 1, to: 2, bandwidth: '10G', status: 'up' },
            { from: 2, to: 3, bandwidth: '1G', status: 'up' },
            { from: 2, to: 4, bandwidth: '1G', status: 'degraded' },
            { from: 1, to: 5, bandwidth: '10G', status: 'up' },
            { from: 2, to: 6, bandwidth: '1G', status: 'up' },
            { from: 2, to: 7, bandwidth: '10G', status: 'up' },
            { from: 2, to: 8, bandwidth: '1G', status: 'down' },
            { from: 3, to: 9, bandwidth: '1G', status: 'up' },
            { from: 4, to: 10, bandwidth: '100M', status: 'up' }
        ];
    }
    
    setupEventListeners() {
        // Filtro de búsqueda
        const searchInput = document.getElementById('deviceSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterDevices(e.target.value);
            });
        }
        
        // Filtro por tipo
        const typeFilter = document.getElementById('deviceTypeFilter');
        if (typeFilter) {
            typeFilter.addEventListener('change', (e) => {
                this.filterByType(e.target.value);
            });
        }
        
        // Botón de agregar dispositivo
        const addBtn = document.getElementById('addDevice');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.addNewDevice();
            });
        }
    }
    
    initMap() {
        const mapContainer = document.getElementById('networkMap');
        if (!mapContainer) return;
        
        // Crear canvas para el mapa
        const canvas = document.createElement('canvas');
        canvas.width = mapContainer.clientWidth;
        canvas.height = mapContainer.clientHeight;
        canvas.id = 'networkCanvas';
        mapContainer.appendChild(canvas);
        
        // Inicializar contexto
        this.ctx = canvas.getContext('2d');
        
        // Configurar redimensionamiento
        window.addEventListener('resize', () => {
            canvas.width = mapContainer.clientWidth;
            canvas.height = mapContainer.clientHeight;
            this.render();
        });
        
        // Configurar eventos del canvas
        this.setupCanvasEvents(canvas);
        
        // Renderizar inicial
        this.render();
    }
    
    setupCanvasEvents(canvas) {
        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            this.handleCanvasClick(x, y);
        });
        
        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            this.handleMouseMove(x, y);
        });
    }
    
    handleCanvasClick(x, y) {
        // Buscar dispositivo clickeado
        const clickedDevice = this.devices.find(device => {
            const distance = Math.sqrt(
                Math.pow(device.x - x, 2) + Math.pow(device.y - y, 2)
            );
            return distance < 30; // Radio del dispositivo
        });
        
        if (clickedDevice) {
            this.selectDevice(clickedDevice);
        } else {
            this.selectedDevice = null;
            this.render();
        }
    }
    
    handleMouseMove(x, y) {
        // Resaltar dispositivo bajo el cursor
        const hoveredDevice = this.devices.find(device => {
            const distance = Math.sqrt(
                Math.pow(device.x - x, 2) + Math.pow(device.y - y, 2)
            );
            return distance < 30;
        });
        
        this.hoveredDevice = hoveredDevice;
        this.render();
    }
    
    selectDevice(device) {
        this.selectedDevice = device;
        this.render();
        
        // Mostrar información del dispositivo
        this.showDeviceInfo(device);
    }
    
    showDeviceInfo(device) {
        // Crear tooltip o panel de información
        const infoDiv = document.createElement('div');
        infoDiv.className = 'device-info-panel';
        infoDiv.innerHTML = `
            <h4>${device.name}</h4>
            <p><strong>Tipo:</strong> ${this.getDeviceTypeLabel(device.type)}</p>
            <p><strong>IP:</strong> ${device.ip}</p>
            <p><strong>Estado:</strong> <span class="status-${device.status}">${device.status}</span></p>
            <button class="btn-small" onclick="window.vnocNetworkMap.showDeviceModal(${device.id})">
                Ver Detalles
            </button>
        `;
        
        // Posicionar cerca del dispositivo
        infoDiv.style.position = 'absolute';
        infoDiv.style.left = `${device.x + 40}px`;
        infoDiv.style.top = `${device.y}px`;
        
        // Remover tooltip anterior
        const oldTooltip = document.querySelector('.device-info-panel');
        if (oldTooltip) oldTooltip.remove();
        
        // Agregar al mapa
        document.getElementById('networkMap').appendChild(infoDiv);
    }
    
    getDeviceTypeLabel(type) {
        const labels = {
            'router': 'Router',
            'switch': 'Switch',
            'firewall': 'Firewall',
            'server': 'Servidor',
            'ap': 'Access Point',
            'camera': 'Cámara'
        };
        return labels[type] || type;
    }
    
    showDeviceModal(deviceId) {
        const device = this.devices.find(d => d.id === deviceId);
        if (device && window.vnocSystem) {
            window.vnocSystem.showDeviceModal(device);
        }
    }
    
    render() {
        if (!this.ctx) return;
        
        const canvas = this.ctx.canvas;
        
        // Limpiar canvas
        this.ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Dibujar conexiones primero
        this.renderConnections();
        
        // Dibujar dispositivos
        this.renderDevices();
        
        // Dibujar selección
        if (this.selectedDevice) {
            this.renderSelection();
        }
    }
    
    renderConnections() {
        this.connections.forEach(conn => {
            const fromDevice = this.devices.find(d => d.id === conn.from);
            const toDevice = this.devices.find(d => d.id === conn.to);
            
            if (!fromDevice || !toDevice) return;
            
            // Color según estado
            let color;
            switch(conn.status) {
                case 'up': color = '#10b981'; break;
                case 'degraded': color = '#f59e0b'; break;
                case 'down': color = '#ef4444'; break;
                default: color = '#6b7280';
            }
            
            // Grosor según ancho de banda
            let width = 2;
            if (conn.bandwidth.includes('10G')) width = 4;
            else if (conn.bandwidth.includes('1G')) width = 3;
            
            // Dibujar línea
            this.ctx.beginPath();
            this.ctx.moveTo(fromDevice.x, fromDevice.y);
            this.ctx.lineTo(toDevice.x, toDevice.y);
            this.ctx.strokeStyle = color;
            this.ctx.lineWidth = width;
            this.ctx.stroke();
            
            // Etiqueta de ancho de banda
            const midX = (fromDevice.x + toDevice.x) / 2;
            const midY = (fromDevice.y + toDevice.y) / 2;
            
            this.ctx.fillStyle = 'white';
            this.ctx.fillRect(midX - 20, midY - 10, 40, 20);
            
            this.ctx.fillStyle = color;
            this.ctx.font = '10px Inter';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(conn.bandwidth, midX, midY);
        });
    }
    
    renderDevices() {
        this.devices.forEach(device => {
            // Color según estado
            let color;
            switch(device.status) {
                case 'online': color = '#10b981'; break;
                case 'warning': color = '#f59e0b'; break;
                case 'offline': color = '#ef4444'; break;
                default: color = '#6b7280';
            }
            
            // Icono según tipo
            let icon;
            switch(device.type) {
                case 'router': icon = '🔄'; break;
                case 'switch': icon = '🔀'; break;
                case 'firewall': icon = '🛡️'; break;
                case 'server': icon = '🖥️'; break;
                case 'ap': icon = '📶'; break;
                case 'camera': icon = '📷'; break;
                default: icon = '🔘';
            }
            
            // Dibujar círculo del dispositivo
            this.ctx.beginPath();
            this.ctx.arc(device.x, device.y, 30, 0, Math.PI * 2);
            this.ctx.fillStyle = this.hoveredDevice === device ? 
                this.lightenColor(color, 30) : color;
            this.ctx.fill();
            
            this.ctx.strokeStyle = device === this.selectedDevice ? '#3b82f6' : 'white';
            this.ctx.lineWidth = device === this.selectedDevice ? 3 : 2;
            this.ctx.stroke();
            
            // Dibujar icono
            this.ctx.fillStyle = 'white';
            this.ctx.font = '20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(icon, device.x, device.y);
            
            // Nombre del dispositivo
            this.ctx.fillStyle = '#374151';
            this.ctx.font = '12px Inter';
            this.ctx.fillText(device.name, device.x, device.y + 40);
        });
    }
    
    renderSelection() {
        // Resaltar dispositivo seleccionado
        this.ctx.beginPath();
        this.ctx.arc(this.selectedDevice.x, this.selectedDevice.y, 35, 0, Math.PI * 2);
        this.ctx.strokeStyle = '#3b82f6';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }
    
    lightenColor(color, percent) {
        // Convertir hex a RGB
        let r = parseInt(color.slice(1, 3), 16);
        let g = parseInt(color.slice(3, 5), 16);
        let b = parseInt(color.slice(5, 7), 16);
        
        // Aclarar
        r = Math.min(255, r + (255 - r) * percent / 100);
        g = Math.min(255, g + (255 - g) * percent / 100);
        b = Math.min(255, b + (255 - b) * percent / 100);
        
        // Convertir de nuevo a hex
        return `#${Math.round(r).toString(16).padStart(2, '0')}${Math.round(g).toString(16).padStart(2, '0')}${Math.round(b).toString(16).padStart(2, '0')}`;
    }
    
    filterDevices(searchTerm) {
        const devicesList = document.getElementById('devicesList');
        if (!devicesList) return;
        
        searchTerm = searchTerm.toLowerCase();
        const filtered = this.devices.filter(device =>
            device.name.toLowerCase().includes(searchTerm) ||
            device.ip.includes(searchTerm)
        );
        
        this.renderDevicesList(filtered);
    }
    
    filterByType(type) {
        const devicesList = document.getElementById('devicesList');
        if (!devicesList) return;
        
        const filtered = type === 'all' 
            ? this.devices 
            : this.devices.filter(device => device.type === type);
        
        this.renderDevicesList(filtered);
    }
    
    renderDevicesList(devices = null) {
        const devicesList = document.getElementById('devicesList');
        if (!devicesList) return;
        
        const displayDevices = devices || this.devices;
        
        devicesList.innerHTML = '';
        
        displayDevices.forEach(device => {
            const deviceItem = document.createElement('div');
            deviceItem.className = 'device-list-item';
            deviceItem.innerHTML = `
                <div class="device-list-icon device-${device.type}">
                    <i class="fas fa-${this.getDeviceIcon(device.type)}"></i>
                </div>
                <div class="device-list-info">
                    <div class="device-list-name">${device.name}</div>
                    <div class="device-list-details">
                        <span>${device.ip}</span>
                        <span class="device-status ${device.status}">${device.status}</span>
                    </div>
                </div>
                <button class="device-list-action" data-id="${device.id}">
                    <i class="fas fa-ellipsis-v"></i>
                </button>
            `;
            
            // Configurar evento click
            deviceItem.addEventListener('click', () => {
                this.selectDevice(device);
                this.centerOnDevice(device);
            });
            
            // Configurar menú de acción
            const actionBtn = deviceItem.querySelector('.device-list-action');
            actionBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.showDeviceActions(device, actionBtn);
            });
            
            devicesList.appendChild(deviceItem);
        });
    }
    
    getDeviceIcon(type) {
        const icons = {
            'router': 'route',
            'switch': 'share-alt',
            'firewall': 'shield-alt',
            'server': 'server',
            'ap': 'wifi',
            'camera': 'video'
        };
        return icons[type] || 'hdd';
    }
    
    centerOnDevice(device) {
        // Centrar vista en el dispositivo seleccionado
        const canvas = document.getElementById('networkCanvas');
        if (!canvas) return;
        
        const container = document.getElementById('networkMap');
        const offsetX = device.x - container.clientWidth / 2;
        const offsetY = device.y - container.clientHeight / 2;
        
        // Aquí implementaríamos el desplazamiento de la vista
        // Por simplicidad en esta demo, solo resaltamos
        this.selectedDevice = device;
        this.render();
    }
    
    showDeviceActions(device, button) {
        // Crear menú de acciones
        const menu = document.createElement('div');
        menu.className = 'device-actions-menu';
        menu.innerHTML = `
            <button data-action="details"><i class="fas fa-info-circle"></i> Detalles</button>
            <button data-action="ping"><i class="fas fa-broadcast-tower"></i> Ping</button>
            <button data-action="ssh"><i class="fas fa-terminal"></i> SSH</button>
            <button data-action="restart"><i class="fas fa-redo"></i> Reiniciar</button>
            <button data-action="monitor"><i class="fas fa-chart-line"></i> Monitorear</button>
        `;
        
        // Posicionar cerca del botón
        const rect = button.getBoundingClientRect();
        menu.style.position = 'fixed';
        menu.style.left = `${rect.right - 200}px`;
        menu.style.top = `${rect.bottom}px`;
        
        // Configurar acciones
        menu.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.getAttribute('data-action');
                this.handleDeviceAction(device, action);
                menu.remove();
            });
        });
        
        // Cerrar al hacer click fuera
        document.addEventListener('click', function closeMenu(e) {
            if (!menu.contains(e.target) && e.target !== button) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        });
        
        // Agregar al documento
        document.body.appendChild(menu);
    }
    
    handleDeviceAction(device, action) {
        switch(action) {
            case 'details':
                this.showDeviceModal(device.id);
                break;
            case 'ping':
                this.pingDevice(device);
                break;
            case 'ssh':
                this.sshToDevice(device);
                break;
            case 'restart':
                this.restartDevice(device);
                break;
            case 'monitor':
                this.monitorDevice(device);
                break;
        }
    }
    
    pingDevice(device) {
        // Simular ping
        const latency = Math.floor(Math.random() * 100);
        const success = Math.random() > 0.1; // 90% éxito
        
        if (success) {
            window.vnocSystem?.showNotification(
                'Ping exitoso',
                `${device.name} (${device.ip}) respondió en ${latency}ms`
            );
        } else {
            window.vnocSystem?.showNotification(
                'Ping fallido',
                `${device.name} (${device.ip}) no responde`
            );
        }
    }
    
    sshToDevice(device) {
        window.vnocSystem?.showNotification(
            'Conexión SSH',
            `Iniciando conexión SSH a ${device.ip}...`
        );
    }
    
    restartDevice(device) {
        window.vnocSystem?.showNotification(
            'Reinicio programado',
            `El reinicio de ${device.name} ha sido programado`
        );
    }
    
    monitorDevice(device) {
        window.vnocSystem?.showNotification(
            'Monitoreo activado',
            `Monitoreo en tiempo real activado para ${device.name}`
        );
    }
    
    addNewDevice() {
        // Simular descubrimiento de nuevo dispositivo
        const newId = Math.max(...this.devices.map(d => d.id)) + 1;
        const newDevice = {
            id: newId,
            name: `Nuevo Dispositivo ${newId}`,
            type: ['server', 'switch', 'router'][Math.floor(Math.random() * 3)],
            ip: `192.168.1.${100 + newId}`,
            status: 'online',
            x: Math.random() * 500 + 100,
            y: Math.random() * 300 + 100
        };
        
        this.devices.push(newDevice);
        this.render();
        this.renderDevicesList();
        
        window.vnocSystem?.showNotification(
            'Dispositivo agregado',
            `${newDevice.name} ha sido agregado al mapa de red`
        );
    }
}

// Inicializar cuando el DOM esté listo
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', () => {
        if (window.vnocSystem) {
            window.vnocNetworkMap = new VNOCNetworkMap(window.vnocSystem);
            
            // Renderizar lista inicial de dispositivos
            setTimeout(() => {
                window.vnocNetworkMap.renderDevicesList();
            }, 100);
        }
    });
}