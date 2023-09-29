let interval;

addEventListener('message', ({ data }) => {
  switch (data) {
    case 'setPingInterval':
      interval = setInterval(() => {
        postMessage('ping');
      }, 20000);
      break;
    case 'clearPingInterval':
      clearInterval(interval);
      break;
  }
});
