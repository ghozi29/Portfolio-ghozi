const traces = [
    [[-1.4, .10], [-.85, .10], [-.69, .30], [-.33, .30], [-.18, .48], [.14, .48]],
    [[-1.44, .24], [-.90, .24], [-.73, .44], [-.42, .44], [-.27, .60], [.14, .60]],
    [[-1.37, .42], [-1.06, .42], [-.91, .58], [-.55, .58], [-.32, .79], [.07, .79]],
    [[-1.38, .66], [-.96, .66], [-.79, .82], [-.37, .82], [-.20, .96], [.16, .96]],
    [[-1.05, .03], [-.52, .03], [-.34, .23], [-.06, .23], [.10, .38], [.43, .38]],
    [[-.47, .06], [-.13, .06], [.04, .20], [.53, .20], [.67, .38], [1.40, .38]],
    [[-.13, .13], [.21, .13], [.40, .28], [.76, .28], [.97, .48], [1.43, .48]],
    [[.48, .49], [.75, .49], [.87, .62], [1.11, .62], [1.28, .79], [1.54, .79]],
    [[.48, .60], [.69, .60], [.81, .72], [1.04, .72], [1.20, .93], [1.57, .93]],
    [[.08, .88], [.38, .88], [.51, .74], [.67, .74], [.80, .86], [1.17, .86]],
    [[.23, .68], [.23, .83], [.41, 1.03], [.75, 1.03]],
    [[.34, .68], [.34, .77], [.50, .92], [.82, .92]],
];

export function createCircuitBackdrop(canvas) {
    const context = canvas.getContext('2d');
    if (!context) return () => {};
    const still = document.createElement('canvas');
    const background = still.getContext('2d');
    if (!background) return () => {};

    let width = 0;
    let height = 0;
    let density = 1;
    let routes = [];
    let frame = 0;
    let elapsed = 0;
    let previousFrame = 0;

    function project([x, depth, lift = 0]) {
        const scale = 1 / (.7 + depth * .65);
        return [
            width * (.52 + x * .49 * scale),
            height * (.30 + (1 - depth) * .51 * scale - lift * scale),
        ];
    }

    function drawLine(ctx, points) {
        ctx.beginPath();
        ctx.moveTo(...points[0]);
        for (const point of points.slice(1)) ctx.lineTo(...point);
    }

    function drawChip() {
        const corners = [[.13, .43], [.50, .43], [.50, .68], [.13, .68]];
        const floor = corners.map(point => project(point));
        const face = corners.map(point => project([...point, .045]));
        for (const [points, color] of [
            [[floor[0], floor[1], face[1], face[0]], 'rgba(88, 44, 145, .16)'],
            [[floor[1], floor[2], face[2], face[1]], 'rgba(88, 44, 145, .22)'],
            [face, 'rgba(119, 65, 177, .075)'],
        ]) {
            drawLine(background, points);
            background.closePath();
            background.fillStyle = color;
            background.fill();
            background.strokeStyle = 'rgba(91, 47, 143, .22)';
            background.stroke();
        }
        const center = [[.22, .50, .046], [.40, .50, .046], [.40, .61, .046], [.22, .61, .046]];
        drawLine(background, center.map(project));
        background.closePath();
        background.stroke();
    }

    function resize() {
        ({ width, height } = canvas.getBoundingClientRect());
        if (width < 1 || height < 1) return;
        density = Math.min(window.devicePixelRatio || 1, 1.5);
        still.width = canvas.width = Math.round(width * density);
        still.height = canvas.height = Math.round(height * density);
        background.setTransform(density, 0, 0, density, 0, 0);

        routes = traces.map((trace, index) => {
            const points = trace.map(project);
            const segments = points.slice(1).map((end, i) => {
                const start = points[i];
                return { start, end, length: Math.hypot(end[0] - start[0], end[1] - start[1]) };
            });
            drawLine(background, points);
            background.strokeStyle = index % 3 === 0 ? 'rgba(101, 51, 160, .28)' : 'rgba(101, 51, 160, .17)';
            background.lineWidth = index % 3 === 0 ? 1.45 : 1;
            background.stroke();
            for (const pad of [points[0], points.at(-1)]) {
                background.beginPath();
                background.arc(pad[0], pad[1], 3.1, 0, Math.PI * 2);
                background.fillStyle = '#f6f0fc';
                background.fill();
                background.stroke();
            }
            return { segments, length: segments.reduce((sum, segment) => sum + segment.length, 0) };
        });
        drawChip();
        paint();
    }

    function paint() {
        if (width < 1 || height < 1) return;
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(still, 0, 0);
        context.setTransform(density, 0, 0, density, 0, 0);

        routes.forEach(({ segments, length }, index) => {
            let travel = ((elapsed * (.105 + (index % 4) * .014)) + length * index * .167) % length;
            let segment = segments[0];
            for (const candidate of segments) {
                segment = candidate;
                if (travel <= segment.length) break;
                travel -= segment.length;
            }
            const progress = travel / segment.length;
            const x = segment.start[0] + (segment.end[0] - segment.start[0]) * progress;
            const y = segment.start[1] + (segment.end[1] - segment.start[1]) * progress;
            context.beginPath();
            context.arc(x, y, 7, 0, Math.PI * 2);
            context.fillStyle = index % 3 === 0 ? 'rgba(255, 160, 32, .20)' : 'rgba(140, 75, 213, .18)';
            context.fill();
            context.beginPath();
            context.arc(x, y, 2.6, 0, Math.PI * 2);
            context.fillStyle = index % 3 === 0 ? '#e2821b' : '#793dbe';
            context.fill();
        });
    }

    function tick(now) {
        if (!previousFrame || now - previousFrame >= 30) {
            elapsed += previousFrame ? Math.min(now - previousFrame, 60) : 0;
            previousFrame = now;
            paint();
        }
        frame = requestAnimationFrame(tick);
    }

    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener('resize', resize);
    resize();

    return running => {
        if (running && !frame) {
            previousFrame = 0;
            frame = requestAnimationFrame(tick);
        } else if (!running && frame) {
            cancelAnimationFrame(frame);
            frame = 0;
        }
    };
}
