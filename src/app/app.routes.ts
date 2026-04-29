import { Routes } from '@angular/router';
// import { authGuard } from './guards/authGuard'; //Ver se vou precisar

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
        import('./pages/home/home')
            .then(c => c.Home)
    },
    {
        path: 'acompanhar-pedidos',
        loadComponent: () =>
        import('./pages/cliente-acompanhar-pedidos/cliente-acompanhar-pedidos')
            .then(c => c.ClienteAcompanharPedidos)
        
    },
    {
        path: 'notificacoes',
        loadComponent: () =>
        import('./pages/cliente-notificacoes/cliente-notificacoes')
            .then(c => c.ClienteNotificacoes)
        
    },
    {
        path: 'dashboard-pedidos',
        loadComponent: () =>
        import('./pages/pizzaria-dashboard-pedidos/pizzaria-dashboard-pedidos')
            .then(c => c.PizzariaDashboardPedidos)
        
    },
    {
        path: 'dashboard-estoque',
        loadComponent: () =>
        import('./pages/pizzaria-dashboard-estoque/pizzaria-dashboard-estoque')
            .then(c => c.PizzariaDashboardEstoque)
        
    }


];
