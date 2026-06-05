import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-admin-placeholder',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-placeholder.html',
  styleUrls: ['./admin-placeholder.css', '../admin-theme.css'],
})
export class AdminPlaceholder {
  private route = inject(ActivatedRoute);

  title = this.route.snapshot.data['title'] || 'Page';
  subtitle = this.route.snapshot.data['subtitle'] || 'This section is ready for your implementation.';
}
