// Wersja dla Netlify: ta sama obsługa formularza co w functions/api/contact.js.
import { onRequestPost } from '../../functions/api/contact.js';

export default (request) => onRequestPost({ request, env: process.env });

export const config = { path: '/api/contact', method: 'POST' };
