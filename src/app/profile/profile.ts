import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { GunService } from '../services/gun.service';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  profileData!: any;
  posts: any[] = [];
  editing: boolean = false;
  biographyText: string = '';
  user: any;
  
  private subscription!: Subscription;
  loggedIn: boolean = false;

  constructor(private gunService: GunService, private route: ActivatedRoute) {}

  editProfile() {
    if (this.editing) {
      this.gunService.setProfileData('bio', this.biographyText);
      this.editing = false;
    } else {
      this.editing = true;
    }
  }

  async ngOnInit() {
    this.profileData = await this.gunService.getProfileData(this.route.snapshot.paramMap.get('pub'));
    this.posts = await this.gunService.getUserPosts(this.route.snapshot.paramMap.get('pub'));
    this.biographyText = this.profileData.bio || '';

    this.subscription = this.gunService.loggedIn$.subscribe((status) => {
      this.loggedIn = status;
      this.user = this.gunService.user;
    });

    console.log("Profile pub:", this.profileData.pub);
    console.log("This user pub:", this.user.is?.pub);
  }
}
