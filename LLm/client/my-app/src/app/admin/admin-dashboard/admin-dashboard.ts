import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css', '../admin-theme.css', '../../shared/ai-dashboard-shared.css'],
})
export class AdminDashboard {
  stats = [
    { label: 'Total Conversations', value: '1,284', change: '+12%', icon: 'conversations', route: '/admin/conversations' },
    { label: 'Tokens Used (Today)', value: '48.2K', change: '+8%', icon: 'tokens', route: '/admin/analytics' },
    { label: 'Active AI Models', value: '3', change: 'All online', icon: 'models', route: '/admin/models' },
    { label: 'Voice Calls (Today)', value: '326', change: 'PBX ready', icon: 'api', route: '/admin/call-analytics' },
  ];

  pbxStats = [
    { label: 'Voice Agents', value: '4', route: '/admin/voice-agents' },
    { label: 'Active SIP Trunks', value: '2', route: '/admin/sip-trunks' },
    { label: 'Call Flows', value: '6', route: '/admin/call-flows' },
    { label: 'Avg. AI Resolution', value: '78%', route: '/admin/call-analytics' },
  ];

  models = [
    { name: 'GPT-4o', provider: 'OpenAI', status: 'online', latency: '1.2s', usage: 62 },
    { name: 'Claude 3.5', provider: 'Anthropic', status: 'online', latency: '0.9s', usage: 28 },
    { name: 'Local LLM', provider: 'Ollama', status: 'offline', latency: '—', usage: 10 },
  ];

  tokenUsage = [
    { day: 'Mon', value: 65 },
    { day: 'Tue', value: 45 },
    { day: 'Wed', value: 80 },
    { day: 'Thu', value: 55 },
    { day: 'Fri', value: 90 },
    { day: 'Sat', value: 40 },
    { day: 'Sun', value: 70 },
  ];

  recentQueries = [
    { user: 'john@mail.com', prompt: 'Summarize Q3 sales report...', model: 'GPT-4o', tokens: 842, time: '2 min ago' },
    { user: 'sara@mail.com', prompt: 'Generate onboarding email template...', model: 'Claude 3.5', tokens: 512, time: '8 min ago' },
    { user: 'mike@mail.com', prompt: 'Explain REST API authentication...', model: 'GPT-4o', tokens: 1204, time: '15 min ago' },
    { user: 'admin@mail.com', prompt: 'Analyze user feedback sentiment...', model: 'Claude 3.5', tokens: 678, time: '22 min ago' },
  ];
}
