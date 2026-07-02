import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, ToastModule],
  providers: [MessageService],
  template: `
    <app-navbar />
    <main>
      <router-outlet />
    </main>
    <p-toast position="bottom-right" />
  `,
  styles: [`main { min-height: calc(100vh - 64px); }`]
})
export class AppComponent {}
