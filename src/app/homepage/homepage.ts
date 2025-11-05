import { Component, NgZone, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { GunService } from '../services/gun.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-homepage',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './homepage.html',
  styleUrl: './homepage.css',
})
export class Homepage {
  posts = new Map();
  postsUI: any[] = [];
  newPostContent: string = '';
  user: any = null;
  getAlias: any;

  chats: any[] = [];

  constructor(private gunService: GunService, private router: Router, private zone: NgZone) {
    this.user = this.gunService.user;
  }

  createNewPrivateChat() {
    this.gunService.createNewPrivateChat();
    this.zone.run(() => {
      this.loadChats();
    });
  }

  newPost() {
    if (this.newPostContent.trim().length === 0) {
      return;
    }
    this.gunService.createPost(this.newPostContent.trim());
    this.newPostContent = '';
  }

  async loadChats() {
    this.chats = Object.values(await this.gunService.getAllPrivateChats());
  }

  async ngOnInit() {
    this.gunService.onNewPost(async (data: any) => {
      if (!this.posts.has(data.id)) {
        this.posts.set(data.id, data);
        this.postsUI.push(data);
      }
    });
    this.loadChats();
  }
}