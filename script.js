gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById("bg-canvas");
const context = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render();
});

const frameCount = 40;
const currentFrame = (index) =>
    `./ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`;

const images = [];
const imageSeq = {
    frame: 0
};

// Preload images
let imagesLoaded = 0;
for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images.push(img);
    img.onload = () => {
        imagesLoaded++;
        if (imagesLoaded === frameCount) {
            initScroll();
            initIdleAnimation();
            // Hide loader
            gsap.to("#loader", {
                opacity: 0,
                duration: 1,
                onComplete: () => {
                    document.getElementById("loader").style.display = "none";
                    // Initial animation for intro text
                    gsap.from(".fade-in-glow", {
                        y: 50,
                        opacity: 0,
                        duration: 1.5,
                        ease: "power3.out"
                    });
                }
            });
        }
    };
}

let scrollTween;
function initScroll() {
    // Reveal Robo Background on scroll
    ScrollTrigger.create({
        trigger: "#hero",
        start: "top bottom",
        onEnter: () => {
            gsap.to(canvas, { opacity: 1, duration: 2 });
        },
        onLeaveBack: () => {
            gsap.to(canvas, { opacity: 0, duration: 1 });
        }
    });

    scrollTween = gsap.to(imageSeq, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            scrub: 0.5,
            trigger: "main",
            start: "top top",
            end: "bottom bottom",
            onUpdate: (self) => {
                // Stop idle animation when scrolling
                if (idleTween) idleTween.pause();
                lastScrollTime = Date.now();

                // Show/Hide logo based on scroll
                if (self.progress > 0.05) {
                    gsap.to("#navbar", { opacity: 1, duration: 0.5 });
                } else {
                    gsap.to("#navbar", { opacity: 0, duration: 0.5 });
                }
            }
        },
        onUpdate: render
    });

    // Animate content reveal
    gsap.utils.toArray(".glass-card").forEach((card) => {
        gsap.from(card, {
            y: 100,
            opacity: 0,
            duration: 1,
            scrollTrigger: {
                trigger: card,
                start: "top 80%",
                toggleActions: "play none none reverse"
            }
        });
    });

    // Hero title animation
    gsap.from(".glow-text", {
        scale: 0.8,
        opacity: 0,
        duration: 1.5,
        ease: "power4.out"
    });

    render();
}

// Idle Rotation Feature
let idleTween;
let lastScrollTime = Date.now();
function initIdleAnimation() {
    setInterval(() => {
        const now = Date.now();
        if (now - lastScrollTime > 3000) { // If idle for 3 seconds
            if (!idleTween || !idleTween.isActive()) {
                startRotation();
            }
        }
    }, 1000);
}

function startRotation() {
    // Determine the next frame to loop through all 40 frames for a 360 spin
    idleTween = gsap.to(imageSeq, {
        frame: frameCount - 1,
        duration: 8, // Slower, elegant rotation
        ease: "none",
        onUpdate: render,
        repeat: -1,
        onRepeat: () => {
            imageSeq.frame = 0;
        }
    });
}

// Custom Glowing Cursor Logic
const cursor = document.getElementById("cursor");
const cursorBlur = document.getElementById("cursor-blur");

document.addEventListener("mousemove", (e) => {
    gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.05,
        ease: "power2.out"
    });
    gsap.to(cursorBlur, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.2,
        ease: "power1.out"
    });
});

document.addEventListener("mousedown", () => {
    gsap.to(cursorBlur, {
        width: 180,
        height: 180,
        opacity: 0.8,
        duration: 0.2
    });
});

document.addEventListener("mouseup", () => {
    gsap.to(cursorBlur, {
        width: 120,
        height: 120,
        opacity: 0.6,
        duration: 0.2
    });
});

function render() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    const frameIndex = Math.floor(imageSeq.frame);
    const img = images[frameIndex];
    if (!img) return;

    // Draw image to fill canvas (cover effect)
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.width;
    const ih = img.height;
    const r = Math.max(cw / iw, ch / ih);
    const nw = iw * r;
    const nh = ih * r;
    const cx = (cw - nw) / 2;
    const cy = (ch - nh) / 2 + 100; // Lowered by 100px to avoid navbar overlap

    context.drawImage(img, cx, cy, nw, nh);
}

// Nav background transition
ScrollTrigger.create({
    start: "top -80",
    end: 99999,
    toggleClass: { className: "nav-scrolled", targets: "#navbar" }
});

// Form submission (mock)
const form = document.getElementById("contact-form");
form.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Thank you for your message! Our team will get back to you soon.");
    form.reset();
});
