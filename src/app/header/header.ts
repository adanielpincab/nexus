import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GunService } from '../services/gun.service';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  username: string = '';
  loggedIn: boolean = false;
  userPub: string = '';

  private subscription!: Subscription;

  constructor(private gunService: GunService) {}

  updateUsername() {
    if (this.gunService.user && this.gunService.user.is) {
      const alias = this.gunService.user.is.alias;
      console.log("Logged in as: ", alias);
      this.username = alias;
      this.userPub = this.gunService.user.is.pub;
    } else {
      this.username = 'Not logged in';
      this.userPub = '';
    }
  }

  ngOnInit() {
    this.subscription = this.gunService.loggedIn$.subscribe((status) => {
      this.loggedIn = status;
      this.updateUsername();
    });
  }
}
