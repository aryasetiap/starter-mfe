declare global {
  interface Window {
    env?: Record<string, string | boolean | undefined>;
  }
}

const RUNTIME_ENV_SCRIPT_ATTR = 'data-starter-mfe-runtime-env';

function hasRuntimeApiUrl(): boolean {
  return Boolean(
    (window as any).__envLoaded ||
      (window.parent !== window && (window.parent as any).__envLoaded) ||
      window.env?.['starterApiUrl'] || (window.parent as Window).env?.['starterApiUrl']
  );
}

export async function loadRuntimeEnvironment(): Promise<void> {
  if (hasRuntimeApiUrl()) {
    return;
  }

  const existingScript = document.querySelector(
    `script[${RUNTIME_ENV_SCRIPT_ATTR}]`,
  ) as HTMLScriptElement | null;

  if (existingScript) {
    if (existingScript.dataset['loaded'] === 'true' || hasRuntimeApiUrl()) {
      return;
    }

    await new Promise<void>((resolve, reject) => {
      existingScript.addEventListener('load', () => resolve(), { once: true });
      existingScript.addEventListener('error', () => reject(new Error('Failed to load env.js')), {
        once: true,
      });
    });
    return;
  }

  const script = document.createElement('script');
  script.src = new URL('env.js', import.meta.url).href;
  script.async = false;
  script.setAttribute(RUNTIME_ENV_SCRIPT_ATTR, 'true');

  await new Promise<void>((resolve, reject) => {
    script.addEventListener(
      'load',
      () => {
        script.dataset['loaded'] = 'true';
        (window as any).__envLoaded = true;
        resolve();
      },
      { once: true },
    );
    script.addEventListener('error', () => reject(new Error('Failed to load env.js')), {
      once: true,
    });
    document.head.appendChild(script);
  });
}
