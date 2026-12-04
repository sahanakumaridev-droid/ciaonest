/**
 * Register service worker + Web Push subscription with backend.
 */

import pushService from '../../api/services/push.service.js';

const SW_PATH = '/sw.js';

/**
 * @returns {Promise<ServiceWorkerRegistration|null>}
 */
export async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;
  return navigator.serviceWorker.register(SW_PATH, { scope: '/' });
}

/**
 * Subscribe to Web Push and persist on server.
 * @returns {Promise<boolean>}
 */
export async function subscribeToWebPush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return false;
  }

  const { enabled, publicKey } = await pushService.getVapidPublicKey();
  if (!enabled || !publicKey) return false;

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return false;

  const registration = await registerServiceWorker();
  if (!registration) return false;

  await navigator.serviceWorker.ready;

  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  await pushService.subscribe(subscription.toJSON());
  return true;
}

/**
 * @param {string} base64String
 */
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Show notification via service worker (background tab) or fallback to Notification API.
 */
export async function showMessageAlert({ title, body, url, tag }) {
  if (Notification.permission !== 'granted') return;

  if ('serviceWorker' in navigator) {
    const reg = await navigator.serviceWorker.ready.catch(() => null);
    if (reg?.active) {
      reg.active.postMessage({
        type: 'SHOW_MESSAGE_NOTIFICATION',
        title,
        body,
        url,
        tag,
      });
      return;
    }
  }

  const notification = new Notification(title, {
    body,
    icon: '/icon.png',
    tag: tag ?? 'ciaonest-message',
    data: { url },
  });
  notification.onclick = () => {
    window.focus();
    window.location.href = url;
    notification.close();
  };
}
