let buildReleaseIntervalMap: Map<number, ReturnType<typeof setInterval>> = new Map();

addEventListener('message', ({data} : {data: {action: string, releaseId: number}}) => {
    switch (data.action) {
        case 'setBuildReleaseInterval':
            let timer = 0;
            const interval = setInterval(() => {
                timer++;
                let seconds = timer % 60;
                let minutes = Math.trunc(timer / 60);
                postMessage({time: ('0' + minutes).slice(-2) + ':' + ('0' + seconds).slice(-2), releaseId: data.releaseId});
            }, 1000);
            buildReleaseIntervalMap.set(data.releaseId, interval);
            break;
        case 'clearBuildReleaseInterval':
            clearInterval(buildReleaseIntervalMap.get(data.releaseId));
            buildReleaseIntervalMap.delete(data.releaseId);
            break;
        case 'clear':
            for (let [key, value] of buildReleaseIntervalMap) {
                clearInterval(value);
                buildReleaseIntervalMap.delete(key);
            }
            break;
    }
});
