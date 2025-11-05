import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import Gun, { SEA } from 'gun';
import 'gun/sea'; 
import 'gun/axe';



const USER_BIO = 'bio';
const USER_POSTS = 'posts';
const USER_PRIVATE_CHATS = 'private-chats';

const GLOBAL_POSTS = 'nexus-global-posts';
const CHAT_PREFIX = 'nexus-chat/'

@Injectable({
  providedIn: 'root'
})
export class GunService {
  public gun: any;
  public user: any;

  private loggedInSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  public loggedIn$: Observable<boolean> = this.loggedInSubject.asObservable();

  constructor() {
    this.gun = Gun({
      peers: ['http://localhost:8765/gun'],
      axe: false,
      localStorage: true
    });
    this.user = this.gun.user();
    this.user.recall({ sessionStorage: true });
  }

  async sha256Hex(message: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    
    // Convertir ArrayBuffer a HEX
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    return hashHex;
  }

  register(username: string, password: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.user.create(username, password, (ack: any) => {
        if (ack.err) reject(ack.err);
        else {
          resolve(ack)
        };
      });
    });
  }

  login(username: string, password: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.user.auth(username, password, { remember: true }, (ack: any) => {
        if (ack.err) reject(ack.err);
        else {
          resolve(ack);
          this.loggedInSubject.next(true);
        }
      });
    });
  }

  logout() {
    this.user.leave();
    this.loggedInSubject.next(false);
  }

  async getAlias(pub: string) {
    return await this.gun.user(pub).get('alias');
  }

  async getProfileData(pub: string | null) {
    if (!pub) throw new Error('Public key is necessary to fetch profile data.');

    return {
      pub: pub,
      alias: await this.gun.user(pub).get('alias'),
      bio: await this.gun.user(pub).get(USER_BIO)
    }
  }

  async getUserPosts(pub: string | null) {
    if (!pub) throw new Error('Public key is necessary to fetch user posts.');

    const posts: any[] = [];
    await this.gun.user(pub).get(USER_POSTS).map().once(async (post: any) => {
      const author = await this.getAlias(pub);
      posts.push({ ...post, author });
    });
    return posts;
  }

  setProfileData(key: string, value: string) {
    if (!this.user.is) throw new Error('User not authenticated');
    this.user.get(key).put(value);
  }

  onNewPost(callback: (data: any) => void) {
    this.gun.get(GLOBAL_POSTS).map().on(async (postInfo: any) => {
      const post = await this.gun.user(postInfo.pub).get(USER_POSTS).get(postInfo.id);
      const author = await this.getAlias(postInfo.pub);
      console.log("New post received: ", post);
      if (post) {
        callback({ ...post, author });
      }
    });
  }

  async createPost(content: string) {
    if (!this.user.is) {
      throw new Error('User not authenticated');
    }

    const post = {
      text: content,
      pub: this.user.is.pub,
      id: crypto.randomUUID()
    };

    this.user.get(USER_POSTS).get(post.id).put(post);
    this.gun.get(GLOBAL_POSTS).set({pub: post.pub, id: post.id});
  }

  async createNewPrivateChat() {
    const chatID = crypto.randomUUID();
    const chat = {
      id: chatID,
      // @ts-ignore
      password: await SEA.random(32),
      name: 'Chat ' + chatID.slice(0, 5)
    }

    let chatContainer = await this.user.get(USER_PRIVATE_CHATS);

    if (!chatContainer) {
      chatContainer = {}
    } else {
      chatContainer = await SEA.decrypt(chatContainer, this.user._.sea);
    }

    chatContainer[chat.id] = chat;
    let encryptedContainer = await SEA.encrypt(chatContainer, this.user._.sea);
    this.user.get(USER_PRIVATE_CHATS).put(encryptedContainer);

    console.log("Created new private chat, hash: ", await this.sha256Hex(chat.id));
  }

  async getAllPrivateChats() {
    let chatContainer = await this.user.get(USER_PRIVATE_CHATS);

    if (!chatContainer) {
      return {};
    } else {
      chatContainer = await SEA.decrypt(chatContainer, this.user._.sea);
      return chatContainer;
    }
  }

  async getPrivateChat(chatID: string) {
    const chatHash = await this.sha256Hex(chatID);
    const chatInfo = (await this.getAllPrivateChats())[chatID];
    const chatMessages = await this.gun.get(CHAT_PREFIX + chatHash).map().once(async (msg: any): Promise<any> => {
      const decryptedMessage = await SEA.decrypt(msg, chatInfo.password);
      const verifiedMessage = await SEA.verify(decryptedMessage, msg.senderPub);
      if (verifiedMessage) {
        return verifiedMessage;
      }
    });

    return {
      info: chatInfo,
      messages: chatMessages
    }
  }

  async sendMessageToChat(chatID: string, messageText: string) {
    const chatInfo = (await this.getAllPrivateChats())[chatID];
    if (!chatInfo) {
      throw new Error('Chat not found');
    }
    const chatHash = await this.sha256Hex(chatID);
    const message = {
      id: crypto.randomUUID(),
      text: messageText,
      timestamp: Date.now(),
      senderPub: this.user.is.pub
    };

    const signedMessage = await SEA.sign(message, this.user._.sea);
    const encryptedMessage = await SEA.encrypt(signedMessage, chatInfo.password);

    this.gun.get(CHAT_PREFIX + chatHash).set(encryptedMessage);
  }

  async sendMessageToPublicChat(chatID: string, messageText: string) {
    const message = {
      id: crypto.randomUUID(),
      text: messageText,
      timestamp: Date.now()
    };

    if (!this.user._.sea) {
      throw new Error('User not authenticated');
    }
    const signedMessage = await SEA.sign(message, this.user._.sea as any);

    this.gun.get(CHAT_PREFIX + chatID).set({signedMessage, senderPub: this.user.is.pub});
  }

  async onPublicChatMessage(chatID: string, callback: (msg: any) => void) {
    this.gun.get(CHAT_PREFIX + chatID).map().on(async (msg: any) => {
      console.log("New public chat message received: ", msg);
      const verifiedMessage = await SEA.verify(msg.signedMessage, msg.senderPub);
      if (verifiedMessage) {
        callback({...verifiedMessage, senderPub: msg.senderPub});
      }
    });
  }
}