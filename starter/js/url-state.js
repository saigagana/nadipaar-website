

export function readQuery(search = window.location.search) {
  if (!search || search === '?') {
    return null;
  }

  let params;

  if (
    search.startsWith('http://') ||
    search.startsWith('https://')
  ) {
    params = new URL(search).searchParams;
  } else {
    params = new URLSearchParams(search);
  }

  if (
    !params.has('from') &&
    !params.has('to') &&
    !params.has('date') &&
    !params.has('time')
  ) {
    return null;
  }

  return {
    from: params.get('from') || '',
    to: params.get('to') || '',
    date: params.get('date') || '',
    time: params.get('time') || ''
  };
}

export function toSearch(query) {
  return `?from=${encodeURIComponent(query.from)}` +
    `&to=${encodeURIComponent(query.to)}` +
    `&date=${encodeURIComponent(query.date)}` +
    `&time=${encodeURIComponent(query.time).replace('%3A', ':')}`;
}
