// Módulo Dashboard para VNOC
class VNOCDashboard {
    constructor(system) {
        this.system = system;
        this.widgets = new Map();
        this.init();
    }
    
    init() {
        // Inicializar widgets del dashboard
        this.initWidgets();
        this.setupDashboardControls();
    }
    
    initWidgets() {
        // Widget de métricas rápidas
        this.addWidget('quick-metrics', {
            title: 'Métricas Rápidas',
            type: 'metrics',
            position: 'top',
            refreshRate: 10000 // 10 segundos
        });
        
        // Widget de estado de servicios
        this.addWidget('services-status', {
            title: 'Estado de Servicios',
            type: 'status',
            position: 'left',
            refreshRate: 15000 // 15 segundos
        });
        
        // Widget de alertas recientes
        this.addWidget('recent-alerts', {
            title: 'Alertas Recientes',
            type: 'alerts',
            position: 'right',
            refreshRate: 5000 // 5 segundos
        });
    }
    
    addWidget(id, config) {
        this.widgets.set(id, {
            id,
            config,
            data: null,
            lastUpdate: null,
            element: null
        });
    }
    
    setupDashboardControls() {
        // Configurar controles de dashboard personalizado
        this.setupWidgetDragging();
        this.setupWidgetResizing();
        this.setupThemeSwitcher();
    }
    
    setupWidgetDragging() {
        // Implementar drag and drop para widgets
        // (Código simplificado para demo)
        console.log('Drag and drop de widgets configurado');
    }
    
    setupWidgetResizing() {
        // Implementar redimensionamiento de widgets
        // (Código simplificado para demo)
        console.log('Redimensionamiento de widgets configurado');
    }
    
    setupThemeSwitcher() {
        // Agregar botón de cambio de tema
        const themeBtn = document.createElement('button');
        themeBtn.className = 'btn-icon theme-switcher';
        themeBtn.innerHTML = '<i class="fas fa-moon"></i>';
        themeBtn.title = 'Cambiar tema';
        
        themeBtn.addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Agregar al header si existe
        const userControls = document.querySelector('.user-controls');
        if (userControls) {
            userControls.appendChild(themeBtn);
        }
    }
    
    toggleTheme() {
        const body = document.body;
        const isDark = body.classList.contains('dark-theme');
        
        if (isDark) {
            body.classList.remove('dark-theme');
            localStorage.setItem('vnoc-theme', 'light');
        } else {
            body.classList.add('dark-theme');
            localStorage.setItem('vnoc-theme', 'dark');
        }
    }
    
    updateWidget(widgetId, data) {
        const widget = this.widgets.get(widgetId);
        if (!widget) return;
        
        widget.data = data;
        widget.lastUpdate = new Date();
        
        this.renderWidget(widget);
    }
    
    renderWidget(widget) {
        // Implementar renderizado de widget según tipo
        switch(widget.config.type) {
            case 'metrics':
                this.renderMetricsWidget(widget);
                break;
            case 'status':
                this.renderStatusWidget(widget);
                break;
            case 'alerts':
                this.renderAlertsWidget(widget);
                break;
        }
    }
    
    renderMetricsWidget(widget) {
        // Implementar renderizado de widget de métricas
        console.log(`Renderizando widget de métricas: ${widget.id}`);
    }
    
    renderStatusWidget(widget) {
        // Implementar renderizado de widget de estado
        console.log(`Renderizando widget de estado: ${widget.id}`);
    }
    
    renderAlertsWidget(widget) {
        // Implementar renderizado de widget de alertas
        console.log(`Renderizando widget de alertas: ${widget.id}`);
    }
    
    // Métodos de utilidad para el dashboard
    createSparklineChart(data, elementId, color = '#10b981') {
        const canvas = document.createElement('canvas');
        canvas.id = elementId;
        canvas.width = 100;
        canvas.height = 30;
        
        const ctx = canvas.getContext('2d');
        
        // Dibujar sparkline simple
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        
        const max = Math.max(...data);
        const min = Math.min(...data);
        const range = max - min || 1;
        
        data.forEach((value, index) => {
            const x = (index / (data.length - 1)) * canvas.width;
            const y = canvas.height - ((value - min) / range) * canvas.height;
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        
        ctx.stroke();
        
        return canvas;
    }
    
    createProgressCircle(value, max = 100, size = 40) {
        const container = document.createElement('div');
        container.className = 'progress-circle';
        container.style.width = `${size}px`;
        container.style.height = `${size}px`;
        
        const percentage = (value / max) * 100;
        const color = this.getProgressColor(percentage);
        
        container.innerHTML = `
            <svg width="${size}" height="${size}">
                <circle cx="${size/2}" cy="${size/2}" r="${size/2 - 4}" 
                        stroke="#e5e7eb" stroke-width="4" fill="none"/>
                <circle cx="${size/2}" cy="${size/2}" r="${size/2 - 4}" 
                        stroke="${color}" stroke-width="4" fill="none"
                        stroke-dasharray="${2 * Math.PI * (size/2 - 4)}"
                        stroke-dashoffset="${2 * Math.PI * (size/2 - 4) * (1 - percentage/100)}"
                        transform="rotate(-90 ${size/2} ${size/2})"/>
            </svg>
            <div class="progress-value">${Math.round(percentage)}%</div>
        `;
        
        return container;
    }
    
    getProgressColor(percentage) {
        if (percentage >= 90) return '#ef4444'; // Rojo
        if (percentage >= 70) return '#f59e0b'; // Naranja
        if (percentage >= 50) return '#3b82f6'; // Azul
        return '#10b981'; // Verde
    }
}

// Exportar para uso global
if (typeof window !== 'undefined') {
    window.VNOCDashboard = VNOCDashboard;
}