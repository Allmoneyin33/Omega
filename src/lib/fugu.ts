/** OMEGA FUGU ENGINE | Tony Giatano Jones */
export const initForgeWorkstation = async (onIdle: (isIdle: boolean) => void) => {
    try {
        // Screen Wake Lock: Maintain Telemetry Visibility
        if ('wakeLock' in (navigator as any)) {
            await (navigator as any).wakeLock.request('screen');
            console.log("[FORGE] Screen Wake Lock Active.");
        }
        
        // Idle Detection: Sovereign Hardening
        if ('IdleDetector' in (window as any)) {
            const status = await (window as any).IdleDetector.requestPermission();
            if (status === 'granted') {
                const detector = new (window as any).IdleDetector();
                detector.addEventListener('change', () => {
                    if (detector.userState === 'idle') {
                        onIdle(true);
                    } else {
                        onIdle(false);
                    }
                });
                await detector.start({ threshold: 60000 });
                console.log("[FORGE] Idle Detection Active.");
            }
        }

        console.log("[FORGE] Sensory Tools Active.");
    } catch (err) {
        console.warn("[FORGE] Some sensory tools could not be initialized:", err);
    }
};
