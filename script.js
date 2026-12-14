
/* =================================
   CHRISTIAN ENLIGHTENMENT
   Twilight Starfield
   Version 2.0
================================= */

(function () {
    "use strict";

    // Wait until the page is ready
    function initializeStarfield() {

        // Remove previous CSS sparkle layer
        var style = document.createElement("style");
        style.textContent = "body::before { display: none !important; }";
        document.head.appendChild(style);

        // Create background canvas
        var canvas = document.createElement("canvas");
        canvas.setAttribute("aria-hidden", "true");

        canvas.style.cssText =
            "position:fixed;" +
            "inset:0;" +
            "width:100%;" +
            "height:100%;" +
            "pointer-events:none;" +
            "z-index:-1;";

        document.body.appendChild(canvas);

        var ctx = canvas.getContext("2d");
        if (!ctx) return;

        var reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        var width = 0;
        var height = 0;
        var dpr = 1;

        var stars = [];
        var shooter = null;
        var nextShooter = 0;
        var rafId = null;
        var lastTime = 0;

        var TINTS = [
            [255, 255, 255],
            [255, 236, 190],
            [210, 220, 255]
        ];

        function rand(min, max) {
            return min + Math.random() * (max - min);
        }

        // Build the starfield
        function buildStars() {

            var count = Math.min(
                500,
                Math.round((width * height) / 3500)
            );

            stars = [];

            for (var i = 0; i < count; i++) {

                var y = Math.pow(Math.random(), 1.4) * height;
                var horizon = Math.max(0, 1 - y / height);

                stars.push({
                    x: Math.random() * width,
                    y: y,
                    r: Math.random() > 0.96
                        ? rand(0.9, 1.4)
                        : rand(0.3, 0.8),

                    base: rand(0.35, 1) *
                        Math.pow(horizon, 1.1),

                    speed: rand(0.4, 1.6),
                    phase: rand(0, Math.PI * 2),

                    tint: TINTS[
                        Math.floor(Math.random() * TINTS.length)
                    ]
                });
            }
        }

        // Adjust canvas for screen size and resolution
        function resize() {

            dpr = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            width = window.innerWidth;
            height = window.innerHeight;

            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            buildStars();
            draw(performance.now());
        }

        // Draw an individual star
        function drawStar(star, time) {

            var twinkle = reduceMotion.matches
                ? 1
                : 0.65 + 0.35 *
                    Math.sin(
                        time * 0.001 * star.speed +
                        star.phase
                    );

            var alpha = Math.max(
                0,
                Math.min(1, star.base * twinkle)
            );

            if (alpha < 0.02) return;

            var color = star.tint.join(",");

            ctx.fillStyle =
                "rgba(" + color + "," + alpha + ")";

            ctx.beginPath();
            ctx.arc(
                star.x,
                star.y,
                star.r,
                0,
                Math.PI * 2
            );
            ctx.fill();

            // Gentle glow around brighter stars
            if (star.r > 0.85 && alpha > 0.5) {

                ctx.fillStyle =
                    "rgba(" + color + "," +
                    alpha * 0.15 + ")";

                ctx.beginPath();
                ctx.arc(
                    star.x,
                    star.y,
                    star.r * 3,
                    0,
                    Math.PI * 2
                );
                ctx.fill();
            }
        }

        // Schedule shooting stars
        function maybeStartShooter(time) {

            if (shooter || time < nextShooter) return;

            shooter = {
                x: rand(width * 0.1, width * 0.9),
                y: rand(0, height * 0.3),

                vx: rand(4, 7),
                vy: rand(2, 4),

                life: 0,
                maxLife: rand(35, 55),
                length: rand(70, 130)
            };
        }

        // Draw and animate shooting stars
        function drawShooter() {

            if (!shooter) return;

            var s = shooter;

            var tailX = s.x - s.vx * s.length / 5;
            var tailY = s.y - s.vy * s.length / 5;

            var gradient = ctx.createLinearGradient(
                tailX,
                tailY,
                s.x,
                s.y
            );

            var alpha = Math.max(
                0,
                1 - s.life / s.maxLife
            );

            gradient.addColorStop(
                0,
                "rgba(255,236,190,0)"
            );

            gradient.addColorStop(
                1,
                "rgba(255,255,255," + alpha + ")"
            );

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1.7;
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(s.x, s.y);
            ctx.stroke();

            // Bright shooting-star head
            ctx.fillStyle =
                "rgba(255,255,255," + alpha + ")";

            ctx.beginPath();
            ctx.arc(s.x, s.y, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Main animation
        function draw(time) {

            ctx.clearRect(0, 0, width, height);

            for (var i = 0; i < stars.length; i++) {
                drawStar(stars[i], time);
            }

            if (reduceMotion.matches) return;

            var delta = lastTime
                ? Math.min((time - lastTime) / 16.67, 2)
                : 1;

            lastTime = time;

            maybeStartShooter(time);

            if (shooter) {

                drawShooter();

                shooter.x += shooter.vx * delta;
                shooter.y += shooter.vy * delta;
                shooter.life += delta;

                if (
                    shooter.life >= shooter.maxLife ||
                    shooter.x > width + 150 ||
                    shooter.y > height + 150
                ) {
                    shooter = null;

                    // Random interval between shooting stars
                    nextShooter = time + rand(8000, 18000);
                }
            }
        }

        // Animation loop
        function animate(time) {

            rafId = null;

            if (document.hidden) return;

            draw(time);

            rafId = requestAnimationFrame(animate);
        }

        function startAnimation() {

            if (reduceMotion.matches || document.hidden) {
                draw(performance.now());
                return;
            }

            if (rafId === null) {
                lastTime = 0;
                rafId = requestAnimationFrame(animate);
            }
        }

        function stopAnimation() {

            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        }

        // Respond to browser visibility
        document.addEventListener(
            "visibilitychange",
            function () {

                if (document.hidden) {
                    stopAnimation();
                } else {
                    startAnimation();
                }
            }
        );

        // Respond to reduced-motion preferences
        if (reduceMotion.addEventListener) {
            reduceMotion.addEventListener(
                "change",
                function () {
                    shooter = null;
                    lastTime = 0;
                    stopAnimation();
                    startAnimation();
                }
            );
        }

        // Respond to window resizing
        window.addEventListener("resize", resize);

        // Initial setup
        nextShooter = performance.now() + 4000;

        resize();
        startAnimation();
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializeStarfield
        );
    } else {
        initializeStarfield();
    }

})();

