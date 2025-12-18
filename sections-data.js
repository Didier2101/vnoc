// Funciones para poblar secciones adicionales

// Agregar al prototipo de VNOCSystem
if (typeof VNOCSystem !== 'undefined') {
    // Función para cargar todos los dispositivos
    VNOCSystem.prototype.loadAllDevices = function() {
        const devices = [
            { id: 1, name: 'Core-Switch-01', type: 'switch', status: 'online', ip: '192.168.1.1', uptime: '45 días', cpu: 35, memory: 42 },
            { id: 2, name: 'Core-Switch-02', type: 'switch', status: 'online', ip: '192.168.1.2', uptime: '45 días', cpu: 38, memory: 45 },
            { id: 3, name: 'Router-Edge-01', type: 'router', status: 'online', ip: '192.168.1.254', uptime: '120 días', cpu: 28, memory: 35 },
            { id: 4, name: 'Firewall-Main', type: 'firewall', status: 'online', ip: '192.168.1.253', uptime: '90 días', cpu: 52, memory: 60 },
            { id: 5, name: 'Server-DB-01', type: 'server', status: 'warning', ip: '192.168.10.10', uptime: '30 días', cpu: 85, memory: 78 },
            { id: 6, name: 'Server-WEB-01', type: 'server', status: 'online', ip: '192.168.10.20', uptime: '60 días', cpu: 45, memory: 52 },
            { id: 7, name: 'Server-WEB-02', type: 'server', status: 'online', ip: '192.168.10.21', uptime: '60 días', cpu: 42, memory: 48 },
            { id: 8, name: 'Server-API-01', type: 'server', status: 'online', ip: '192.168.10.30', uptime: '45 días', cpu: 38, memory: 44 },
            { id: 9, name: 'Switch-Floor-1', type: 'switch', status: 'online', ip: '192.168.2.1', uptime: '180 días', cpu: 22, memory: 28 },
            { id: 10, name: 'Switch-Floor-2', type: 'switch', status: 'online', ip: '192.168.2.2', uptime: '180 días', cpu: 25, memory: 30 },
            { id: 11, name: 'AP-Office-01', type: 'switch', status: 'online', ip: '192.168.3.1', uptime: '90 días', cpu: 18, memory: 22 },
            { id: 12, name: 'AP-Office-02', type: 'switch', status: 'online', ip: '192.168.3.2', uptime: '90 días', cpu: 20, memory: 24 },
            { id: 13, name: 'Storage-NAS-01', type: 'server', status: 'online', ip: '192.168.10.50', uptime: '200 días', cpu: 15, memory: 65 },
            { id: 14, name: 'Backup-Server', type: 'server', status: 'online', ip: '192.168.10.60', uptime: '150 días', cpu: 12, memory: 35 },
            { id: 15, name: 'VPN-Gateway', type: 'router', status: 'online', ip: '192.168.1.100', uptime: '75 días', cpu: 32, memory: 40 }
        ];
        
        const devicesList = document.getElementById('allDevicesList');
        if (!devicesList) return;
        
        devicesList.innerHTML = '';
        
        devices.forEach(device => {
            const deviceCard = document.createElement('div');
            deviceCard.style.cssText = 'background: var(--gray-50); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1rem; border-left: 4px solid ' + (device.status === 'online' ? 'var(--success)' : device.status === 'warning' ? 'var(--warning)' : 'var(--danger)');
            
            deviceCard.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.75rem;">
                    <div>
                        <h4 style="font-weight: 700; color: var(--gray-900); margin: 0 0 0.25rem 0;">${device.name}</h4>
                        <div style="font-size: 0.875rem; color: var(--gray-600);">${device.ip} • ${device.type}</div>
                    </div>
                    <span style="padding: 0.25rem 0.75rem; background: ${device.status === 'online' ? 'var(--success)' : device.status === 'warning' ? 'var(--warning)' : 'var(--danger)'}; color: white; border-radius: var(--radius-sm); font-size: 0.75rem; font-weight: 600;">
                        ${device.status === 'online' ? '● Online' : device.status === 'warning' ? '⚠ Warning' : '● Offline'}
                    </span>
                </div>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; font-size: 0.875rem;">
                    <div>
                        <div style="color: var(--gray-600);">Uptime</div>
                        <div style="font-weight: 600; color: var(--gray-900);">${device.uptime}</div>
                    </div>
                    <div>
                        <div style="color: var(--gray-600);">CPU</div>
                        <div style="font-weight: 600; color: ${device.cpu > 80 ? 'var(--danger)' : device.cpu > 60 ? 'var(--warning)' : 'var(--success)'};">${device.cpu}%</div>
                    </div>
                    <div>
                        <div style="color: var(--gray-600);">Memoria</div>
                        <div style="font-weight: 600; color: ${device.memory > 80 ? 'var(--danger)' : device.memory > 60 ? 'var(--warning)' : 'var(--success)'};">${device.memory}%</div>
                    </div>
                </div>
            `;
            
            devicesList.appendChild(deviceCard);
        });
    };
    
    // Función para cargar monitoreo
    VNOCSystem.prototype.loadMonitoring = function() {
        // Cargar servidores de monitoreo
        const servers = [
            { name: 'DB-Primary', status: 'online', cpu: 65, memory: 72, response: '12ms' },
            { name: 'DB-Replica', status: 'online', cpu: 42, memory: 58, response: '15ms' },
            { name: 'Cache-Redis', status: 'online', cpu: 28, memory: 45, response: '2ms' }
        ];
        
        const serversContainer = document.getElementById('monitoringServers');
        if (serversContainer) {
            serversContainer.innerHTML = servers.map(s => `
                <div style="padding: 0.75rem; background: var(--gray-50); border-radius: var(--radius-md); margin-bottom: 0.5rem;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                        <span style="font-weight: 600;">${s.name}</span>
                        <span style="color: var(--success);">● ${s.status}</span>
                    </div>
                    <div style="display: flex; gap: 1rem; font-size: 0.875rem; color: var(--gray-600);">
                        <span>CPU: ${s.cpu}%</span>
                        <span>RAM: ${s.memory}%</span>
                        <span>Ping: ${s.response}</span>
                    </div>
                </div>
            `).join('');
        }
        
        // Cargar bases de datos
        const databases = [
            { name: 'PostgreSQL', connections: 245, size: '1.2 TB', status: 'healthy' },
            { name: 'MongoDB', connections: 128, size: '450 GB', status: 'healthy' },
            { name: 'Redis', connections: 1024, size: '8 GB', status: 'healthy' }
        ];
        
        const dbContainer = document.getElementById('monitoringDatabases');
        if (dbContainer) {
            dbContainer.innerHTML = databases.map(db => `
                <div style="padding: 0.75rem; background: var(--gray-50); border-radius: var(--radius-md); margin-bottom: 0.5rem;">
                    <div style="font-weight: 600; margin-bottom: 0.5rem;">${db.name}</div>
                    <div style="font-size: 0.875rem; color: var(--gray-600);">
                        <div>Conexiones: ${db.connections}</div>
                        <div>Tamaño: ${db.size}</div>
                    </div>
                </div>
            `).join('');
        }
        
        // Cargar servicios
        const services = [
            { name: 'API Gateway', status: 'running', uptime: '99.9%' },
            { name: 'Load Balancer', status: 'running', uptime: '100%' },
            { name: 'CDN', status: 'running', uptime: '99.8%' }
        ];
        
        const servicesContainer = document.getElementById('monitoringServices');
        if (servicesContainer) {
            servicesContainer.innerHTML = services.map(svc => `
                <div style="padding: 0.75rem; background: var(--gray-50); border-radius: var(--radius-md); margin-bottom: 0.5rem;">
                    <div style="display: flex; justify-content: space-between;">
                        <span style="font-weight: 600;">${svc.name}</span>
                        <span style="color: var(--success);">● ${svc.status}</span>
                    </div>
                    <div style="font-size: 0.875rem; color: var(--gray-600); margin-top: 0.25rem;">
                        Uptime: ${svc.uptime}
                    </div>
                </div>
            `).join('');
        }
    };
    
    // Función para cargar reportes
    VNOCSystem.prototype.loadReports = function() {
        const reports = [
            { name: 'Reporte Mensual - Diciembre 2024', date: '16/12/2024', type: 'PDF', size: '2.4 MB', status: 'completed' },
            { name: 'Análisis de Seguridad - Semana 50', date: '15/12/2024', type: 'PDF', size: '1.8 MB', status: 'completed' },
            { name: 'Rendimiento de Red - Q4 2024', date: '14/12/2024', type: 'XLSX', size: '850 KB', status: 'completed' },
            { name: 'Incidentes y Resoluciones', date: '13/12/2024', type: 'PDF', size: '1.2 MB', status: 'completed' },
            { name: 'Uso de Recursos - Noviembre', date: '01/12/2024', type: 'PDF', size: '3.1 MB', status: 'completed' }
        ];
        
        const reportsList = document.getElementById('reportsList');
        if (!reportsList) return;
        
        reportsList.innerHTML = reports.map(report => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: var(--gray-50); border-radius: var(--radius-md); margin-bottom: 0.75rem; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='var(--gray-100)'" onmouseout="this.style.background='var(--gray-50)'">
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div style="width: 40px; height: 40px; background: var(--primary-100); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; color: var(--primary-600);">
                        <i class="fas fa-file-${report.type.toLowerCase() === 'pdf' ? 'pdf' : 'excel'}"></i>
                    </div>
                    <div>
                        <div style="font-weight: 600; color: var(--gray-900);">${report.name}</div>
                        <div style="font-size: 0.875rem; color: var(--gray-600);">${report.date} • ${report.type} • ${report.size}</div>
                    </div>
                </div>
                <button class="btn btn-outline" onclick="alert('Descargando ${report.name}...')" style="padding: 0.5rem 1rem;">
                    <i class="fas fa-download"></i> Descargar
                </button>
            </div>
        `).join('');
    };
}
