import { describe, it, expect } from 'vitest';
import { mapNotificationRow, normalizeStudentNotificationHref } from './notification.mapper.js';

describe('notification.mapper', () => {
  it('normalizes relative dashboard hrefs', () => {
    expect(normalizeStudentNotificationHref('/dashboard/messages')).toBe('/dashboard/messages');
    expect(normalizeStudentNotificationHref('/messages')).toBe('/dashboard/messages');
  });

  it('maps API row to UI shape', () => {
    const row = mapNotificationRow({
      id: 1,
      title: 'New message',
      body: 'Hello',
      href: '/dashboard/messages?thread=2',
      readAt: null,
      createdAt: new Date().toISOString(),
    });
    expect(row?.read).toBe(false);
    expect(row?.title).toBe('New message');
  });
});
