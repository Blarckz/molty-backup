import { NextResponse } from 'next/server';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const DATA_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');
const TASKS_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'va-tasks.json');

interface Task {
  id: string;
  account: string;
  action: string;
  time?: string;
  details?: string;
  done: boolean;
  priority: 'high' | 'medium' | 'low';
}

function generateTasks(): Task[] {
  const tasks: Task[] = [];
  
  if (!existsSync(DATA_FILE)) {
    return tasks;
  }

  try {
    const raw = readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);
    const now = new Date();
    const hour = now.getHours();

    for (const [username, acc] of Object.entries(data.accounts || {})) {
      const account = acc as any;
      const latest = account.latest || {};
      const posts = account.recent_posts || [];

      // Generate posting tasks based on optimal times (morning and evening)
      if (posts.length > 0) {
        // Morning post
        if (hour < 12) {
          tasks.push({
            id: `post-${username}-am`,
            account: username,
            action: 'Post content',
            time: '10:00 - 12:00',
            details: 'Upload prepared reel with trending audio',
            done: false,
            priority: 'high',
          });
        }
        
        // Evening post
        if (hour < 20) {
          tasks.push({
            id: `post-${username}-pm`,
            account: username,
            action: 'Post content',
            time: '18:00 - 20:00',
            details: 'Upload second reel of the day',
            done: false,
            priority: 'medium',
          });
        }
      }

      // Engagement tasks for accounts with followers
      if ((latest.followers || 0) > 100) {
        tasks.push({
          id: `engage-${username}`,
          account: username,
          action: 'Reply to comments',
          details: 'Reply to all new comments from last 24h',
          done: false,
          priority: 'medium',
        });
      }

      // Check for low engagement - needs attention
      if ((latest.engagement_rate || 0) < 2 && (latest.followers || 0) > 500) {
        tasks.push({
          id: `boost-${username}`,
          account: username,
          action: 'Boost engagement',
          details: 'Like & comment on 20 posts in niche',
          done: false,
          priority: 'high',
        });
      }

      // Story tasks
      if ((latest.followers || 0) > 200) {
        tasks.push({
          id: `story-${username}`,
          account: username,
          action: 'Post stories',
          details: 'Upload 3-5 stories throughout the day',
          done: false,
          priority: 'low',
        });
      }
    }

    // Add general tasks
    tasks.push({
      id: 'hashtag-research',
      account: 'ALL',
      action: 'Hashtag research',
      details: 'Find 5 new trending hashtags in niche',
      done: false,
      priority: 'low',
    });

    tasks.push({
      id: 'competitor-check',
      account: 'ALL',
      action: 'Check competitors',
      details: 'Review top 3 competitor accounts for content ideas',
      done: false,
      priority: 'low',
    });

  } catch (err) {
    console.error('Error generating tasks:', err);
  }

  return tasks;
}

function loadTasks(): { date: string; tasks: Task[]; notes: string } {
  const today = new Date().toISOString().split('T')[0];
  
  if (existsSync(TASKS_FILE)) {
    try {
      const saved = JSON.parse(readFileSync(TASKS_FILE, 'utf-8'));
      if (saved.date === today) {
        return saved;
      }
    } catch {}
  }

  // Generate new tasks for today
  const tasks = generateTasks();
  const data = { date: today, tasks, notes: '' };
  writeFileSync(TASKS_FILE, JSON.stringify(data, null, 2));
  return data;
}

function saveTasks(data: { date: string; tasks: Task[]; notes: string }) {
  writeFileSync(TASKS_FILE, JSON.stringify(data, null, 2));
}

export async function GET() {
  try {
    const data = loadTasks();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error loading tasks:', error);
    return NextResponse.json({ error: 'Failed to load tasks' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = loadTasks();

    if (body.action === 'toggle' && body.taskId) {
      data.tasks = data.tasks.map(t => 
        t.id === body.taskId ? { ...t, done: !t.done } : t
      );
      saveTasks(data);
    }

    if (body.action === 'saveNotes' && typeof body.notes === 'string') {
      data.notes = body.notes;
      saveTasks(data);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving tasks:', error);
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}
