import { Component } from '@angular/core';
import { GunService } from '../services/gun.service';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginUsername: string = '';
  loginPassword: string = '';
  registerForm: FormGroup;
  loginForm: FormGroup;
  loginError: string = '';
  registerError: string = '';

  constructor(private gunService: GunService, private fb: FormBuilder, private router: Router) {
    this.registerForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(8)]]
    });

    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  login() {
    if (!this.loginForm.valid) return;

    this.gunService.login(this.loginForm.value.username, this.loginForm.value.password)
      .then(() => {
        console.log("login successful: ", this.gunService.user.is);
        this.router.navigate(['/home']);
      })
      .catch((error) => {
        console.error("login failed: ", error);
        this.loginError = error;
      });
  }

  register() {
    if (!this.registerForm.valid) return;

    const { username, password } = this.registerForm.value;
    this.gunService.register(username, password)
      .then(() => {
        console.log("registration successful: ", this.gunService.user.is);
      })
      .catch((error) => {
      console.error("registration failed: ", error);
      this.registerError = error;
    });
  }
  
  ngOnInit() {
  }
}
