import { Routes } from '@angular/router';
import { Homepage } from './homepage/homepage';
import { Login } from './login/login';
import { Fourofour } from './fourofour/fourofour';
import { Logout } from './logout/logout';
import { Profile } from './profile/profile';
import { Chat } from './chat/chat';

export const routes: Routes = [
    { path: '', component: Homepage },
    { path: 'home', component: Homepage },
    { path: 'login', component: Login },
    { path: 'logout', component: Logout },
    { path: 'profile/:pub', component: Profile },
    { path: 'chat/:id', component: Chat },
    { path: '**', component: Fourofour },
];
