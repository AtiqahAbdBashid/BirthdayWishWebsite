'use client';

import { useEffect, useRef } from 'react';

interface PetalSettings {
    colors?: string[];
    count?: number;
    speed?: number;
    sizeRange?: { min: number; max: number };
}

interface JapanesePetalsProps {
    theme?: {
        petalColors?: string[];
        petalCount?: number;
        petalSpeed?: number;
        petalSize?: { min: number; max: number };
    };
}

export default function JapanesePetals({ theme }: JapanesePetalsProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Use theme settings with fallbacks
    const petalColors = theme?.petalColors || ['#FFD1DC', '#FFB7C5', '#FF9FAB', '#FFC0CB'];
    const petalCount = theme?.petalCount || 40;
    const petalSpeed = theme?.petalSpeed || 2;
    const petalSizeRange = theme?.petalSize || { min: 5, max: 12 };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Petal class
        class Petal {
            x: number;
            y: number;
            size: number;
            speedX: number;
            speedY: number;
            rotation: number;
            rotationSpeed: number;
            color: string;
            opacity: number;

            constructor(canvasWidth: number, canvasHeight: number) {
                this.x = Math.random() * canvasWidth;
                this.y = -Math.random() * canvasHeight;
                this.size = petalSizeRange.min + Math.random() * (petalSizeRange.max - petalSizeRange.min);
                this.speedX = -0.6 + Math.random() * 1.2;
                this.speedY = 0.4 + Math.random() * petalSpeed;
                this.rotation = Math.random() * 360;
                this.rotationSpeed = -1 + Math.random() * 2;

                this.color = petalColors[Math.floor(Math.random() * petalColors.length)];
                this.opacity = 0.5 + Math.random() * 0.3;
            }

            update(canvasWidth: number, canvasHeight: number) {
                this.x += this.speedX;
                this.y += this.speedY;
                this.rotation += this.rotationSpeed;

                // Reset if off screen
                if (this.y > canvasHeight + 50) {
                    this.y = -50;
                    this.x = Math.random() * canvasWidth;
                }
                if (this.x > canvasWidth + 50) this.x = -50;
                if (this.x < -50) this.x = canvasWidth + 50;
            }

            draw(ctx: CanvasRenderingContext2D) {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate((this.rotation * Math.PI) / 180);
                ctx.globalAlpha = this.opacity;
                ctx.fillStyle = this.color;

                // Draw petal shape
                ctx.beginPath();
                ctx.ellipse(0, 0, this.size, this.size * 0.6, 0, 0, Math.PI * 2);
                ctx.fill();

                ctx.restore();
            }
        }

        // Create petals with theme count
        const petals: Petal[] = [];
        for (let i = 0; i < petalCount; i++) {
            petals.push(new Petal(canvas.width, canvas.height));
        }

        // Animation loop
        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            petals.forEach(petal => {
                petal.update(canvas.width, canvas.height);
                petal.draw(ctx);
            });

            requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
        };
    }, [petalColors, petalCount, petalSpeed, petalSizeRange]);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-10"
            style={{ display: 'block' }}
        />
    );
}