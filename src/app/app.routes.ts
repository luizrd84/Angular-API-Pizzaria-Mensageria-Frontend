import { Routes } from '@angular/router';
// import { authGuard } from './guards/authGuard'; //Ver se vou precisar

export const routes: Routes = [
    {
        path: '',
        loadComponent: () =>
        import('./pages/home/home')
            .then(c => c.Home)
    }    
   /* {
        path: 'adicionarprojeto',
        loadComponent: () =>
        import('./pages/add-new-project/add-new-project')
            .then(c => c.AddNewProject),
        canActivate: [authGuard]
    }*/

];
