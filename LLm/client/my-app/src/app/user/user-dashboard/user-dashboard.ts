import { DecimalPipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [FormsModule, RouterLink, DecimalPipe],
  templateUrl: './user-dashboard.html',
  styleUrls: ['./user-dashboard.css', '../../admin/admin-theme.css', '../../shared/ai-dashboard-shared.css'],
})
export class UserDashboard {
  chatInput = '';

  promptSuggestions = [
    'Summarize this document for me',
    'Write a professional email',
    'Explain this concept simply',
    'Generate ideas for my project',
    'Help me debug my code',
    'Create a meeting agenda',
  ];

  recentChats = [
    { title: 'Q3 Report Summary', preview: 'Here is a summary of your Q3...', time: '10 min ago' },
    { title: 'Email Draft', preview: 'Subject: Welcome to the team...', time: '1 hr ago' },
    { title: 'API Documentation', preview: 'REST API uses JWT tokens...', time: 'Yesterday' },
  ];

  sampleMessages = [
    { role: 'user', text: 'How can AI help me with daily tasks?', time: 'Just now' },
    {
      role: 'assistant',
      text: 'AI can help you draft emails, summarize documents, answer questions, generate code, and automate repetitive workflows. Start by typing a prompt below or pick a suggestion.',
      time: 'Just now',
    },
  ];

  usage = { tokensUsed: 12400, tokensLimit: 50000, chatsToday: 8 };

  get usagePercent(): number {
    return Math.round((this.usage.tokensUsed / this.usage.tokensLimit) * 100);
  }

  applyPrompt(prompt: string): void {
    this.chatInput = prompt;
  }

  sendMessage(): void {
    if (!this.chatInput.trim()) {
      return;
    }
    // TODO: Connect to your AI backend API here
    this.chatInput = '';
  }
}
