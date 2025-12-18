// Funciones globales para notificaciones
function toggleNotifications() {
    const dropdown = document.getElementById('notificationsDropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
        if (dropdown.style.display === 'block') {
            loadNotifications();
        }
    }
}

function clearAllNotifications() {
    const notificationsList = document.getElementById('notificationsList');
    if (notificationsList) {
        notificationsList.innerHTML = '<div style="padding: 2rem; text-align: center; color: var(--gray-600);">No hay notificaciones nuevas</div>';
    }
    const badge = document.getElementById('notificationsBtn');
    if (badge) {
        badge.setAttribute('data-count', '0');
    }
}

function loadNotifications() {
    const notifications = [
        {
            id: 1,
            type: 'critical',
            icon: 'exclamation-circle',
            title: 'Servidor DB-01 Alto Uso de CPU',
            message: 'El servidor de base de datos está utilizando 95% de CPU',
            time: 'Hace 5 minutos',
            color: '#ef4444'
        },
        {
            id: 2,
            type: 'warning',
            icon: 'exclamation-triangle',
            title: 'Mantenimiento Programado',
            message: 'Mantenimiento del switch principal mañana a las 2:00 AM',
            time: 'Hace 1 hora',
            color: '#f59e0b'
        },
        {
            id: 3,
            type: 'info',
            icon: 'info-circle',
            title: 'Backup Completado',
            message: 'Backup diario completado exitosamente (245 GB)',
            time: 'Hace 2 horas',
            color: '#3b82f6'
        },
        {
            id: 4,
            type: 'success',
            icon: 'check-circle',
            title: 'Actualización Aplicada',
            message: 'Sistema actualizado a la versión 2.4.1',
            time: 'Hace 3 horas',
            color: '#10b981'
        },
        {
            id: 5,
            type: 'warning',
            icon: 'shield-alt',
            title: 'Intento de Acceso Bloqueado',
            message: '12 intentos de acceso no autorizado bloqueados',
            time: 'Hace 4 horas',
            color: '#f59e0b'
        }
    ];
    
    const notificationsList = document.getElementById('notificationsList');
    if (!notificationsList) return;
    
    notificationsList.innerHTML = '';
    
    notifications.forEach(notif => {
        const notifItem = document.createElement('div');
        notifItem.style.cssText = 'padding: 1rem; border-bottom: 1px solid var(--gray-200); cursor: pointer; transition: background 0.2s;';
        notifItem.onmouseover = function() { this.style.background = 'var(--gray-50)'; };
        notifItem.onmouseout = function() { this.style.background = 'white'; };
        
        notifItem.innerHTML = `
            <div style="display: flex; gap: 1rem;">
                <div style="width: 40px; height: 40px; background: ${notif.color}20; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; color: ${notif.color}; flex-shrink: 0;">
                    <i class="fas fa-${notif.icon}"></i>
                </div>
                <div style="flex: 1; min-width: 0;">
                    <div style="font-weight: 600; color: var(--gray-900); margin-bottom: 0.25rem;">${notif.title}</div>
                    <div style="font-size: 0.875rem; color: var(--gray-600); margin-bottom: 0.25rem;">${notif.message}</div>
                    <div style="font-size: 0.75rem; color: var(--gray-500);">${notif.time}</div>
                </div>
            </div>
        `;
        
        notificationsList.appendChild(notifItem);
    });
}

// Cerrar dropdown al hacer click fuera
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('notificationsDropdown');
    const btn = document.getElementById('notificationsBtn');
    if (dropdown && btn && !dropdown.contains(event.target) && !btn.contains(event.target)) {
        dropdown.style.display = 'none';
    }
});
