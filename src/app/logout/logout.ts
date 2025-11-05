import { Component } from '@angular/core';
import { GunService } from '../services/gun.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-logout',
  imports: [],
  templateUrl: './logout.html',
  styleUrl: './logout.css',
})
export class Logout {
  constructor(private gunService: GunService, private router: Router) {}

  ngOnInit() {
    this.gunService.logout();
    this.router.navigate(['/home']);
  }
}
