import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MENU_ITEMS, MenuItem } from '../../../constants/menu.constants';

@Component({
  selector: 'app-mfe-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  protected readonly isOpen = signal(false);
  protected readonly menuItems = signal<MenuItem[]>(MENU_ITEMS);

  // Public method - called from parent component
  toggleSidebar(): void {
    this.isOpen.update(open => !open);
  }

  protected closeSidebar(): void {
    this.isOpen.set(false);
  }

  protected toggleSubmenu(item: MenuItem): void {
    if (item.children) {
      item.expanded = !item.expanded;
    }
  }
}
