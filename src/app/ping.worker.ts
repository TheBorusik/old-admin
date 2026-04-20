let pingInterval: ReturnType<typeof setInterval>;

addEventListener('message', ({data}) => {
    switch (data) {
        case 'setPingInterval':
            pingInterval = setInterval(() => {
                postMessage('ping');
            }, 20000);
            break;
        case 'clearPingInterval':
            clearInterval(pingInterval);
            break;
    }
});
