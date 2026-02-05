import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="container">
      <header>
        <h1>CV Generator</h1>
        <nav>
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Users</a>
          <a routerLink="/add-user" routerLinkActive="active">Add User</a>
        </nav>
      </header>
      <main>
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
    header { margin-bottom: 30px; }
    h1 { color: #333; margin-bottom: 20px; }
    nav a { margin-right: 20px; padding: 10px 15px; text-decoration: none; color: #007bff; border: 1px solid #007bff; border-radius: 4px; }
    nav a.active { background: #007bff; color: white; }
    nav a:hover { background: #0056b3; color: white; }
  `]
})
export class AppComponent {
  title = 'cv-app';
}