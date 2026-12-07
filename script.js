/* =================================
   CHRISTIAN ENLIGHTENMENT
   Twilight Starfield
================================= */

(function () {
    "use strict";

    // Replace the larger CSS sparkles with the canvas stars
    var style = document.createElement("style");
    style.textContent = "body::before { display: none !important; }";
    document.head.appendChild(style);

    // Create the canvas behind all content
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
        "position:fixed;inset:0;width:100%;height:100%;" +
        "pointer-events:none;z-index:-1;";
    document.body.appendChild(canvas);

    var ctx = canvas.getContext("2d");
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    var width = 0;
    var height = 0;
    var dpr = 1;
    var stars = [];
    var shooter = null;
    var nextShooter = 0;
    var rafId = null;

    var TINTS = [
        [255, 255, 255],
        [255, 236, 190],
        [210, 220, 255]
    ];

    function rand(min, max) {
        return min + Math.random() * (max - min);
    }

    function buildStars() {
        var count = Math.min(450, Math.round((width * height) / 3500));
        stars = [];

        for (var i = 0; i < count; i++) {
            var y = Math.pow(Math.random(), 1.4) * height;
            var horizon = Math.max(0, 1 - y / height);
            var fade = Math.pow(horizon, 1.1);

            stars.push({
                x: Math.random() * width,
                y: y,
                r: Math.random() > 0.96 ? rand(0.9, 1.3) : rand(0.3, 0.8),
                base: rand(0.35, 1) * fade,
                speed: rand(0.4, 1.6),
                phase: rand(0, Math.PI * 2),
                tint: TINTS[Math.floor(Math.random() * TINTS.length)]
            });
        }
    }

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildStars();
        draw(performance.now());
    }

    function drawStar(s, time) {
        var twinkle = reduceMotion.matches
            ? 1
            : 0.65 + 0.35 * Math.sin(time * 0.001 * s.speed + s.phase);
        var alpha = Math.max(0, Math.min(1, s.base * twinkle));
        if (alpha < 0.02) return;

        var c = s.tint[0] + "," + s.tint[1] + "," + s.tint[2];

        ctx.fillStyle = "rgba(" + c + "," + alpha + ")";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.r > 0.85 && alpha > 0.5) {
            ctx.fillStyle = "rgba(" + c + "," + alpha * 0.15 + ")";
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r * 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function maybeStartShooter(time) {
        if (shooter || time < nextShooter) return;

        shooter = {
            x: rand(width * 0.1, width * 0.9),
            y: rand(0, height * 0.3),
            vx: rand(5, 8) * (Math.random
