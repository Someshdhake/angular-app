import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from './services/auth.service';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'Full Stack System';
  isLoggedIn = false;
  currentUser: any = null;
  isDarkMode = false;
  sidenavOpen = true;

  navItems = [
    { path: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { path: '/products', icon: 'inventory_2', label: 'Products' },
    { path: '/categories', icon: 'category', label: 'Categories' },
    { path: '/users', icon: 'people', label: 'Users', adminOnly: true }
  ];

  constructor(
    private router: Router,
    private authService: AuthService,
    private themeService: ThemeService
  ) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      // Close mobile sidenav after navigation
      if (window.innerWidth < 768) {
        this.sidenavOpen = false;
      }
    });
  }

  ngOnInit(): void {
    // Check authentication status
    this.authService.isAuthenticated$.subscribe(
      isAuthenticated => {
        this.isLoggedIn = isAuthenticated;
        if (isAuthenticated) {
          this.loadUserProfile();
        }
      }
    );

    // Load theme preference
    this.themeService.isDarkMode$.subscribe(
      isDark => {
        this.isDarkMode = isDark;
        this.updateTheme();
      }
    );

    // Check stored theme
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) {
      this.themeService.setDarkMode(storedTheme === 'dark');
    }
  }

  async loadUserProfile(): Promise<void> {
    try {
      const user = await this.authService.getCurrentUser().toPromise();
      this.currentUser = user;
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  }

  toggleTheme(): void {
    this.themeService.toggleDarkMode();
  }

  toggleSidenav(): void {
    this.sidenavOpen = !this.sidenavOpen;
  }

  isRouteVisible(item: any): boolean {
    if (!item.adminOnly) return true;
    return this.currentUser?.isAdmin || false;
  }

  async logout(): Promise<void> {
    try {
      await this.authService.logout();
      this.router.navigate(['/login']);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  updateTheme(): void {
    document.body.classList.toggle('dark-theme', this.isDarkMode);
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
  }
}

// Dark theme styles
:host-context(.dark-theme) {
  .app-sidenav {
    background: #303030;
    color: white;
  }

  .mat-toolbar {
    background: #424242;
  }
}