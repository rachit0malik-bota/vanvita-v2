import { redirect } from 'next/navigation';

// /portal → redirect to sessions (which will check auth and redirect to login if needed)
export default function PortalIndexPage() {
  redirect('/portal/sessions');
}
