export const AUTH_MODAL_EVENT = 'veravla:open-auth';

export function openAuthModal() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(AUTH_MODAL_EVENT));
}
