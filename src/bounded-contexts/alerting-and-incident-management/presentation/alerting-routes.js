const notificationList = () => import('./views/notification-list.vue')
const reportList = () => import('./views/report-list.vue')

/** Child routes mounted under /notifications. */
const alertingRoutes = [
    { path: '', name: 'notifications-list', component: notificationList, meta: { title: 'Notifications' } },
    { path: 'reports', name: 'alerting-reports', component: reportList, meta: { title: 'Incidents and delays' } },
]

export default alertingRoutes