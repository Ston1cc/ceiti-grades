export function confirmSignOut(onConfirm: () => void) {
  if (window.confirm('Ștergi notele salvate din acest browser?')) onConfirm();
}
