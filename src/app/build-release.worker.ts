type WorkerAction = 'setBuildReleaseInterval' | 'clearBuildReleaseInterval' | 'clear';

interface ReceivedMessageData {
  action: WorkerAction;
  releaseId: number;
}

const buildReleaseIntervalMap: Map<number, ReturnType<typeof setInterval>> = new Map();

addEventListener('message', handleMessage);

function handleMessage(event: MessageEvent<ReceivedMessageData>): void {
  const { action, releaseId } = event.data;

  switch (action) {
    case 'setBuildReleaseInterval': {
      if (buildReleaseIntervalMap.has(releaseId)) {
        return;
      }

      const intervalId = setInterval(() => postMessage({ releaseId }), 1000);

      buildReleaseIntervalMap.set(releaseId, intervalId);

      break;
    }
    case 'clearBuildReleaseInterval': {
      const intervalId = buildReleaseIntervalMap.get(releaseId);

      if (!intervalId) {
        return;
      }

      clearInterval(intervalId);
      buildReleaseIntervalMap.delete(releaseId);

      break;
    }
    case 'clear': {
      for (let [key, value] of buildReleaseIntervalMap) {
        clearInterval(value);
        buildReleaseIntervalMap.delete(key);
      }
    }
  }
}
