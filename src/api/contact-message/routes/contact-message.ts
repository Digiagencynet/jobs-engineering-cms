// Only "submit" is exposed. There are no read, update or delete routes, so visitors' messages can
// only be seen in the admin panel.
export default {
  routes: [
    {
      method: 'POST',
      path: '/contact-messages/submit',
      handler: 'contact-message.submit',
      config: { auth: false },
    },
  ],
};
