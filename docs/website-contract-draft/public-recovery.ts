  const views = {
    library: {
      title: 'Governance documents unavailable',
      message: 'The library is temporarily unavailable. Try again to reopen your current search.',
      path: '/record?type=strategy&goalSlug=pilot-self-hosted-deployments',
      retry: 'Try again', alternate: 'Back to homepage', to: '/',
    },
    edition: {
      title: 'Published record unavailable',
      message: 'This record is temporarily unavailable. Try again to reopen this address.',
      path: '/record/supplier-onboarding/versions/ver_supplier_onboarding_4#onboarding-commitment',
      retry: 'Try again', alternate: 'Browse governance documents', to: '/record',
    },
    export: {
      title: 'Export preview unavailable',
      message: 'The preview is temporarily unavailable. Try again to check which published editions are available for your selected shelves.',
      selection: 'Selected shelves · Goals, Strategies',
      path: '/record?type=strategy&export=preview&shelves=goals&shelves=strategies',
      retry: 'Try preview again', alternate: 'Change shelves', to: '/record?type=strategy&export=choose&shelves=goals&shelves=strategies',
    },
  };
  const view = views[new URLSearchParams(location.search).get('state')] ?? views.library;
  for (const nav of document.querySelectorAll('nav')) {
    const entries = { 'What we do': '/what-we-do', Purpose: '/purpose', Cooperative: '/cooperative', 'Governance documents': '/record' };
    for (const [label, path] of Object.entries(entries)) {
      const link = document.createElement('a');
      Object.assign(link, { href: path, textContent: label });
      if (path === '/record' && nav.closest('header')) link.setAttribute('aria-current', 'location');
      nav.append(link);
    }
  }
  document.querySelector('h1').textContent = view.title;
  document.querySelector('#explanation').textContent = view.message;
  Object.assign(document.querySelector('#retry'), { href: view.path, textContent: view.retry });
  Object.assign(document.querySelector('#alternate'), { href: view.to, textContent: view.alternate });
  if (view.selection) Object.assign(document.querySelector('.selection'), { hidden: false, textContent: view.selection });
