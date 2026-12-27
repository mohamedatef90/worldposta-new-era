/**
 * Newsletter hand-off shared by the home page section and the footer: opens the
 * visitor's email app with the request filled in. Returns the message to show,
 * or an empty string when the email address is not valid.
 */
export function subscribeByEmail(event: Event, view: Window | null): string {
  event.preventDefault();
  const form = event.target;
  if (!view || !(form instanceof HTMLFormElement) || !form.reportValidity()) return '';
  const email = String(new FormData(form).get('email') ?? '');
  view.location.href = `mailto:support@worldposta.com?subject=${encodeURIComponent('Newsletter subscription')}&body=${encodeURIComponent('Please subscribe me to WorldPosta updates: ' + email)}`;
  return 'Send the subscription request from your email app.';
}
