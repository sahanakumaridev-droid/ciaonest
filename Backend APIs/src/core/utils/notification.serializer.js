'use strict';

function serializeNotification(n) {
  if (!n) return null;

  return {
    id: n.id,
    userId: n.userId,
    title: n.title,
    body: n.body,
    channel: n.channel,
    href: n.href,
    readAt: n.readAt,
    metadata: n.metadata ?? null,
    createdAt: n.createdAt,
    isRead: !!n.readAt,
  };
}

module.exports = { serializeNotification };
