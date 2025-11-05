import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GunService } from '../services/gun.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-chat',
  imports: [FormsModule, CommonModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class Chat {
  chatId: string = '';
  messageText: string = '';
  messages: any[] = [];
  userPub: string = '';
  
  constructor(private route: ActivatedRoute, private gunService: GunService) {
  }

  sendMessage() {
    this.gunService.sendMessageToPublicChat(this.chatId, this.messageText);
    this.messageText = '';
  }
  
  ngOnInit() {
    if (!this.gunService.user) {
      console.error("User not authenticated");
      return;
    }
    this.userPub = this.gunService.user.is.pub;

    this.chatId = this.route.snapshot.paramMap.get('id') || '';
    if (this.chatId === '') {
      console.error("No chat ID provided in route.");
      return;
    }
    console.log("Chat ID: ", this.chatId);
    this.gunService.onPublicChatMessage(this.chatId, (message: any) => {
      this.messages.push(message);
    });
  }
}
