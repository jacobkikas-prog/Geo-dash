class Particle {
    constructor(x, y, vx, vy, color, life) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.life = life;
        this.maxLife = life;
        this.size = Math.random() * 4 + 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.2;
        this.life--;
    }

    draw(ctx) {
        ctx.globalAlpha = this.life / this.maxLife;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

class Player {
    constructor(x, y, mode = 'wave') {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.velocityY = 0;
        this.velocityX = 5;
        this.jumping = false;
        this.color = '#00d4ff';
        this.gravity = 0.6;
        this.jumpPower = -12;
        this.mode = mode;
        this.particles = [];
        this.trail = [];
        this.rotation = 0;
        this.waveDirection = -1;
        this.waveSpeed = 6;
    }

    jump() {
        if (this.mode === 'wave') {
            this.waveDirection *= -1;
            this.waveSpeed = 10; // Boost kiirus
            this.createParticles();
            
            // Kiirus väheneb aja jooksul
            setTimeout(() => {
                this.waveSpeed = 6;
            }, 300);
        }
    }

    setMode(mode) {
        this.mode = mode;
        this.velocityY = 0;
        this.jumping = false;
    }

    createParticles() {
        for (let i = 0; i < 5; i++) {
            let angle = (Math.PI * 2 / 5) * i;
            let speed = 3;
            this.particles.push(new Particle(
                this.x + this.width / 2,
                this.y + this.height / 2,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                '#0099ff',
                20
            ));
        }
    }

    updateWaveMode() {
        this.y += this.waveDirection * this.waveSpeed;
        
        // Ülesse/alla jooksmise piirid
        if (this.y < 30) {
            this.waveDirection = 1;
            this.y = 30;
        }
        if (this.y > 560) {
            this.waveDirection = -1;
            this.y = 560;
        }

        // Sinine trail
        this.trail.push({
            x: this.x,
            y: this.y,
            life: 20
        });

        if (this.trail.length > 50) {
            this.trail.shift();
        }

        if (Math.random() < 0.5) {
            this.particles.push(new Particle(
                this.x,
                this.y + this.height / 2,
                -2,
                (Math.random() - 0.5) * 2,
                '#0099ff',
                15
            ));
        }
    }

    update(platforms) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update();
            if (this.particles[i].life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        // Update trail
        for (let i = 0; i < this.trail.length; i++) {
            this.trail[i].life--;
        }

        this.updateWaveMode();
        this.x += this.velocityX;
    }

    draw(ctx) {
        // Joonesta trail
        for (let i = 0; i < this.trail.length; i++) {
            let t = this.trail[i];
            ctx.globalAlpha = t.life / 20;
            ctx.fillStyle = '#0099ff';
            ctx.beginPath();
            ctx.arc(t.x + this.width / 2, t.y + this.height / 2, 5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

        // Wave bird - EI KEERLEKS
        ctx.fillStyle = '#00d4ff';
        ctx.beginPath();
        ctx.moveTo(-10, -12);
        ctx.lineTo(12, 0);
        ctx.lineTo(-10, 12);
        ctx.lineTo(-5, 0);
        ctx.fill();

        ctx.strokeStyle = '#0099ff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Tiiva animatsioon
        let wingAngle = Math.sin(Date.now() / 100) * 0.3;
        ctx.save();
        ctx.rotate(wingAngle);
        ctx.strokeStyle = '#00d4ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-6, -8, 7, 0, Math.PI);
        ctx.stroke();
        ctx.restore();

        ctx.restore();

        for (let particle of this.particles) {
            particle.draw(ctx);
        }
    }

    isAlive() {
        return this.y < 700 && this.y > -100;
    }
}

class Platform {
    constructor(x, y, width, height, type = 'normal') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.hit = false;
        this.colors = {
            normal: '#00d4ff',
            spike: '#ff0000',
            moving: '#ffaa00',
            disappearing: '#ff00ff',
            wave: '#00ff00'
        };
        this.color = this.colors[type];
        this.moveSpeed = 2;
        this.moveRange = 100;
        this.originalX = x;
        this.originalY = y;
        this.disappearTimer = 0;
    }

    update() {
        if (this.type === 'moving') {
            this.x = this.originalX + Math.sin(Date.now() / 500) * this.moveRange;
        }

        if (this.type === 'wave') {
            this.y = this.originalY + Math.sin(Date.now() / 300 + this.x / 100) * 30;
        }

        if (this.type === 'disappearing' && this.hit) {
            this.disappearTimer++;
            if (this.disappearTimer > 20) {
                return false;
            }
        }

        return true;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        ctx.shadowBlur = 0;

        if (this.type === 'spike') {
            ctx.fillStyle = '#ff3300';
            for (let i = 0; i < 3; i++) {
                let x = this.x + (this.width / 4) * (i + 0.5);
                ctx.beginPath();
                ctx.moveTo(x, this.y);
                ctx.lineTo(x + 8, this.y + this.height);
                ctx.lineTo(x - 8, this.y + this.height);
                ctx.fill();
            }
        }


        if (this.type === 'top-spike') {
            ctx.fillStyle = '#ff0000';
            for (let i = 0; i < 4; i++) {
                let x = this.x + (this.width / 5) * (i + 0.5);
                ctx.beginPath();
                ctx.moveTo(x, this.y + this.height);
                ctx.lineTo(x + 8, this.y);
                ctx.lineTo(x - 8, this.y);
                ctx.fill();
            }
        } else if (this.type === 'bottom-spike') {
            ctx.fillStyle = '#ff0000';
            for (let i = 0; i < 4; i++) {
                let x = this.x + (this.width / 5) * (i + 0.5);
                ctx.beginPath();
                ctx.moveTo(x, this.y);
                ctx.lineTo(x + 8, this.y + this.height);
                ctx.lineTo(x - 8, this.y + this.height);
                ctx.fill();
            }
        }

        if (this.type === 'disappearing' && this.disappearTimer > 0) {
            ctx.globalAlpha = 1 - (this.disappearTimer / 20);
            ctx.fillStyle = 'rgba(255, 0, 255, 0.3)';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.globalAlpha = 1;
        }
    }

    checkCollision(player) {
        if (this.type === 'spike' || this.type === 'top-spike' || this.type === 'bottom-spike') {
            return player.x + player.width > this.x &&
                   player.x < this.x + this.width &&
                   player.y + player.height > this.y &&
                   player.y < this.y + this.height;
        }
        return false;
    }
}

class Level {
    constructor(levelNumber) {
        this.levelNumber = levelNumber;
        this.platforms = [];
        this.generateLevel();
    }

    generateLevel() {
        this.platforms.push(new Platform(50, 450, 150, 20, 'normal'));
        
        // Spiked üleval ja all - jooksevad läbi
        for (let x = 0; x < 3000; x += 100) {
            this.platforms.push(new Platform(x, -10, 100, 20, 'top-spike'));
            this.platforms.push(new Platform(x, 600, 100, 20, 'bottom-spike'));
        }

        // 20 Wave levelit
        if (this.levelNumber === 1) {
            this.platforms.push(new Platform(250, 200, 120, 20, 'wave'));
            this.platforms.push(new Platform(400, 150, 120, 20, 'wave'));
            this.platforms.push(new Platform(550, 100, 120, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 2) {
            this.platforms.push(new Platform(250, 250, 80, 20, 'spike'));
            this.platforms.push(new Platform(400, 300, 100, 20, 'wave'));
            this.platforms.push(new Platform(550, 200, 80, 20, 'spike'));
            this.platforms.push(new Platform(700, 150, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 3) {
            this.platforms.push(new Platform(250, 200, 100, 20, 'wave'));
            this.platforms.push(new Platform(400, 180, 80, 20, 'spike'));
            this.platforms.push(new Platform(550, 250, 100, 20, 'wave'));
            this.platforms.push(new Platform(700, 320, 80, 20, 'spike'));
            this.platforms.push(new Platform(850, 200, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 4) {
            this.platforms.push(new Platform(250, 150, 100, 20, 'spike'));
            this.platforms.push(new Platform(400, 200, 100, 20, 'wave'));
            this.platforms.push(new Platform(550, 100, 100, 20, 'spike'));
            this.platforms.push(new Platform(700, 250, 100, 20, 'wave'));
            this.platforms.push(new Platform(850, 180, 100, 20, 'spike'));
            this.platforms.push(new Platform(1000, 300, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 5) {
            this.platforms.push(new Platform(250, 200, 100, 20, 'spike'));
            this.platforms.push(new Platform(400, 150, 100, 20, 'spike'));
            this.platforms.push(new Platform(550, 220, 100, 20, 'spike'));
            this.platforms.push(new Platform(700, 100, 100, 20, 'wave'));
            this.platforms.push(new Platform(850, 250, 100, 20, 'normal'));
            this.platforms.push(new Platform(1000, 180, 100, 20, 'spike'));
            this.platforms.push(new Platform(1150, 300, 100, 20, 'wave'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 6) {
            this.platforms.push(new Platform(250, 250, 80, 20, 'spike'));
            this.platforms.push(new Platform(380, 180, 80, 20, 'spike'));
            this.platforms.push(new Platform(510, 220, 80, 20, 'wave'));
            this.platforms.push(new Platform(640, 150, 80, 20, 'spike'));
            this.platforms.push(new Platform(770, 280, 80, 20, 'wave'));
            this.platforms.push(new Platform(900, 200, 80, 20, 'spike'));
            this.platforms.push(new Platform(1030, 240, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 7) {
            this.platforms.push(new Platform(250, 200, 100, 20, 'spike'));
            this.platforms.push(new Platform(400, 100, 100, 20, 'spike'));
            this.platforms.push(new Platform(550, 300, 100, 20, 'spike'));
            this.platforms.push(new Platform(700, 180, 100, 20, 'wave'));
            this.platforms.push(new Platform(850, 280, 100, 20, 'spike'));
            this.platforms.push(new Platform(1000, 150, 100, 20, 'wave'));
            this.platforms.push(new Platform(1150, 240, 100, 20, 'spike'));
            this.platforms.push(new Platform(1300, 100, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 8) {
            this.platforms.push(new Platform(250, 150, 80, 20, 'wave'));
            this.platforms.push(new Platform(370, 250, 80, 20, 'spike'));
            this.platforms.push(new Platform(490, 180, 80, 20, 'spike'));
            this.platforms.push(new Platform(610, 100, 80, 20, 'spike'));
            this.platforms.push(new Platform(730, 280, 80, 20, 'wave'));
            this.platforms.push(new Platform(850, 200, 80, 20, 'spike'));
            this.platforms.push(new Platform(970, 320, 80, 20, 'spike'));
            this.platforms.push(new Platform(1090, 150, 80, 20, 'wave'));
            this.platforms.push(new Platform(1210, 240, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 9) {
            this.platforms.push(new Platform(250, 200, 100, 20, 'spike'));
            this.platforms.push(new Platform(400, 150, 100, 20, 'wave'));
            this.platforms.push(new Platform(550, 280, 100, 20, 'spike'));
            this.platforms.push(new Platform(700, 100, 100, 20, 'spike'));
            this.platforms.push(new Platform(850, 220, 100, 20, 'wave'));
            this.platforms.push(new Platform(1000, 320, 100, 20, 'spike'));
            this.platforms.push(new Platform(1150, 180, 100, 20, 'spike'));
            this.platforms.push(new Platform(1300, 240, 100, 20, 'wave'));
            this.platforms.push(new Platform(1450, 150, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 10) {
            this.platforms.push(new Platform(250, 250, 80, 20, 'wave'));
            this.platforms.push(new Platform(370, 100, 80, 20, 'spike'));
            this.platforms.push(new Platform(490, 300, 80, 20, 'spike'));
            this.platforms.push(new Platform(610, 180, 80, 20, 'spike'));
            this.platforms.push(new Platform(730, 220, 80, 20, 'wave'));
            this.platforms.push(new Platform(850, 100, 80, 20, 'spike'));
            this.platforms.push(new Platform(970, 280, 80, 20, 'spike'));
            this.platforms.push(new Platform(1090, 200, 80, 20, 'wave'));
            this.platforms.push(new Platform(1210, 150, 80, 20, 'spike'));
            this.platforms.push(new Platform(1330, 240, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 11) {
            this.platforms.push(new Platform(250, 200, 100, 20, 'spike'));
            this.platforms.push(new Platform(400, 300, 100, 20, 'spike'));
            this.platforms.push(new Platform(550, 100, 100, 20, 'wave'));
            this.platforms.push(new Platform(700, 250, 100, 20, 'spike'));
            this.platforms.push(new Platform(850, 150, 100, 20, 'spike'));
            this.platforms.push(new Platform(1000, 280, 100, 20, 'spike'));
            this.platforms.push(new Platform(1150, 180, 100, 20, 'wave'));
            this.platforms.push(new Platform(1300, 200, 100, 20, 'spike'));
            this.platforms.push(new Platform(1450, 100, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 12) {
            this.platforms.push(new Platform(250, 150, 80, 20, 'spike'));
            this.platforms.push(new Platform(370, 280, 80, 20, 'wave'));
            this.platforms.push(new Platform(490, 200, 80, 20, 'spike'));
            this.platforms.push(new Platform(610, 100, 80, 20, 'spike'));
            this.platforms.push(new Platform(730, 250, 80, 20, 'spike'));
            this.platforms.push(new Platform(850, 180, 80, 20, 'wave'));
            this.platforms.push(new Platform(970, 320, 80, 20, 'spike'));
            this.platforms.push(new Platform(1090, 220, 80, 20, 'spike'));
            this.platforms.push(new Platform(1210, 100, 80, 20, 'spike'));
            this.platforms.push(new Platform(1330, 240, 80, 20, 'wave'));
            this.platforms.push(new Platform(1450, 180, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 13) {
            this.platforms.push(new Platform(250, 200, 100, 20, 'wave'));
            this.platforms.push(new Platform(400, 100, 100, 20, 'spike'));
            this.platforms.push(new Platform(550, 280, 100, 20, 'spike'));
            this.platforms.push(new Platform(700, 180, 100, 20, 'spike'));
            this.platforms.push(new Platform(850, 220, 100, 20, 'wave'));
            this.platforms.push(new Platform(1000, 320, 100, 20, 'spike'));
            this.platforms.push(new Platform(1150, 150, 100, 20, 'spike'));
            this.platforms.push(new Platform(1300, 250, 100, 20, 'spike'));
            this.platforms.push(new Platform(1450, 100, 100, 20, 'wave'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 14) {
            this.platforms.push(new Platform(250, 250, 80, 20, 'spike'));
            this.platforms.push(new Platform(370, 150, 80, 20, 'spike'));
            this.platforms.push(new Platform(490, 280, 80, 20, 'wave'));
            this.platforms.push(new Platform(610, 200, 80, 20, 'spike'));
            this.platforms.push(new Platform(730, 100, 80, 20, 'spike'));
            this.platforms.push(new Platform(850, 240, 80, 20, 'spike'));
            this.platforms.push(new Platform(970, 180, 80, 20, 'wave'));
            this.platforms.push(new Platform(1090, 320, 80, 20, 'spike'));
            this.platforms.push(new Platform(1210, 220, 80, 20, 'spike'));
            this.platforms.push(new Platform(1330, 100, 80, 20, 'spike'));
            this.platforms.push(new Platform(1450, 240, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 15) {
            this.platforms.push(new Platform(250, 200, 100, 20, 'spike'));
            this.platforms.push(new Platform(400, 300, 100, 20, 'wave'));
            this.platforms.push(new Platform(550, 150, 100, 20, 'spike'));
            this.platforms.push(new Platform(700, 250, 100, 20, 'spike'));
            this.platforms.push(new Platform(850, 100, 100, 20, 'spike'));
            this.platforms.push(new Platform(1000, 280, 100, 20, 'wave'));
            this.platforms.push(new Platform(1150, 180, 100, 20, 'spike'));
            this.platforms.push(new Platform(1300, 220, 100, 20, 'spike'));
            this.platforms.push(new Platform(1450, 100, 100, 20, 'spike'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 16) {
            this.platforms.push(new Platform(250, 150, 80, 20, 'wave'));
            this.platforms.push(new Platform(370, 280, 80, 20, 'spike'));
            this.platforms.push(new Platform(490, 200, 80, 20, 'spike'));
            this.platforms.push(new Platform(610, 320, 80, 20, 'spike'));
            this.platforms.push(new Platform(730, 100, 80, 20, 'wave'));
            this.platforms.push(new Platform(850, 240, 80, 20, 'spike'));
            this.platforms.push(new Platform(970, 180, 80, 20, 'spike'));
            this.platforms.push(new Platform(1090, 300, 80, 20, 'spike'));
            this.platforms.push(new Platform(1210, 150, 80, 20, 'wave'));
            this.platforms.push(new Platform(1330, 220, 80, 20, 'spike'));
            this.platforms.push(new Platform(1450, 100, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 17) {
            this.platforms.push(new Platform(250, 200, 100, 20, 'spike'));
            this.platforms.push(new Platform(400, 100, 100, 20, 'spike'));
            this.platforms.push(new Platform(550, 280, 100, 20, 'wave'));
            this.platforms.push(new Platform(700, 180, 100, 20, 'spike'));
            this.platforms.push(new Platform(850, 300, 100, 20, 'spike'));
            this.platforms.push(new Platform(1000, 150, 100, 20, 'spike'));
            this.platforms.push(new Platform(1150, 250, 100, 20, 'wave'));
            this.platforms.push(new Platform(1300, 180, 100, 20, 'spike'));
            this.platforms.push(new Platform(1450, 100, 100, 20, 'spike'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 18) {
            this.platforms.push(new Platform(250, 250, 80, 20, 'wave'));
            this.platforms.push(new Platform(370, 180, 80, 20, 'spike'));
            this.platforms.push(new Platform(490, 300, 80, 20, 'spike'));
            this.platforms.push(new Platform(610, 150, 80, 20, 'spike'));
            this.platforms.push(new Platform(730, 240, 80, 20, 'wave'));
            this.platforms.push(new Platform(850, 100, 80, 20, 'spike'));
            this.platforms.push(new Platform(970, 280, 80, 20, 'spike'));
            this.platforms.push(new Platform(1090, 200, 80, 20, 'spike'));
            this.platforms.push(new Platform(1210, 320, 80, 20, 'wave'));
            this.platforms.push(new Platform(1330, 180, 80, 20, 'spike'));
            this.platforms.push(new Platform(1450, 240, 100, 20, 'normal'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 19) {
            this.platforms.push(new Platform(250, 200, 100, 20, 'spike'));
            this.platforms.push(new Platform(400, 300, 100, 20, 'spike'));
            this.platforms.push(new Platform(550, 100, 100, 20, 'wave'));
            this.platforms.push(new Platform(700, 250, 100, 20, 'spike'));
            this.platforms.push(new Platform(850, 180, 100, 20, 'spike'));
            this.platforms.push(new Platform(1000, 320, 100, 20, 'spike'));
            this.platforms.push(new Platform(1150, 150, 100, 20, 'wave'));
            this.platforms.push(new Platform(1300, 240, 100, 20, 'spike'));
            this.platforms.push(new Platform(1450, 100, 100, 20, 'spike'));
            this.platforms.push(new Platform(1500, 350, 150, 20, 'normal'));
        } else if (this.levelNumber === 20) {
            // BOSS LEVEL
            this.platforms.push(new Platform(250, 150, 80, 20, 'spike'));
            this.platforms.push(new Platform(370, 280, 80, 20, 'spike'));
            this.platforms.push(new Platform(490, 200, 80, 20, 'wave'));
            this.platforms.push(new Platform(610, 320, 80, 20, 'spike'));
            this.platforms.push(new Platform(730, 100, 80, 20, 'spike'));
            this.platforms.push(new Platform(850, 240, 80, 20, 'wave'));
            this.platforms.push(new Platform(970, 180, 80, 20, 'spike'));
            this.platforms.push(new Platform(1090, 300, 80, 20, 'spike'));
            this.platforms.push(new Platform(1210, 150, 80, 20, 'spike'));
            this.platforms.push(new Platform(1330, 220, 80, 20, 'wave'));
            this.platforms.push(new Platform(1450, 100, 100, 20, 'normal'));
            this.platforms.push(new Platform(1600, 350, 150, 20, 'normal'));
        }
    }

    update() {
        for (let i = 0; i < this.platforms.length; i++) {
            if (!this.platforms[i].update()) {
                this.platforms.splice(i, 1);
                i--;
            }
        }
    }

    draw(ctx, scrollOffset) {
        for (let platform of this.platforms) {
            ctx.save();
            ctx.translate(-scrollOffset, 0);
            platform.draw(ctx);
            ctx.restore();
        }
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = 800;
        this.canvas.height = 600;

        this.currentLevel = 1;
        this.maxLevels = 20;
        this.score = 0;
        this.gameOver = false;
        this.levelComplete = false;
        this.attempts = 0;

        this.initializeGame();
        this.setupControls();
        this.gameLoop();
    }

    initializeGame() {
        this.level = new Level(this.currentLevel);
        this.player = new Player(100, 400, 'wave');
        this.gameOver = false;
        this.levelComplete = false;
        this.levelStartTime = Date.now();
        this.attempts++;
        
        document.getElementById('modeDisplay').textContent = `🌊 WAVE MODE - Attempt ${this.attempts}`;
        document.getElementById('level').textContent = this.currentLevel;
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp' || e.key === ' ') {
                this.player.jump();
            }
        });

        this.canvas.addEventListener('click', () => {
            if (!this.gameOver && !this.levelComplete) {
                this.player.jump();
            }
        });
    }

    update() {
        if (this.gameOver || this.levelComplete) return;

        this.level.update();
        this.player.update(this.level.platforms);

        for (let platform of this.level.platforms) {
            if (platform.checkCollision(this.player)) {
                this.gameOver = true;
                document.getElementById('gameOverScreen').style.display = 'block';
                document.getElementById('gameOverTitle').textContent = 'TAGASI ALGUSESSE!';
                document.getElementById('gameOverMessage').textContent = `Katse ${this.attempts} - Jäit ohtlikule platvormill kinni!`;
            }
        }

        if (!this.player.isAlive()) {
            this.gameOver = true;
            document.getElementById('gameOverScreen').style.display = 'block';
            document.getElementById('gameOverTitle').textContent = 'TAGASI ALGUSESSE!';
            document.getElementById('gameOverMessage').textContent = `Katse ${this.attempts} - Langesid liiga sügavale!`;
        }

        this.score = Math.floor(this.player.x / 10);
        document.getElementById('score').textContent = this.score;

        if (this.player.x > 1450) {
            this.levelComplete = true;
            document.getElementById('gameOverScreen').style.display = 'block';
            document.getElementById('gameOverTitle').textContent = 'LEVEL TÄIDETUD! 🎉';
            document.getElementById('gameOverMessage').textContent = `Level ${this.currentLevel} - Katse ${this.attempts} - Skoor: ${this.score}`;
        }
    }

    draw() {
        this.ctx.fillStyle = '#0a0e27';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.strokeStyle = '#00d4ff';
        this.ctx.globalAlpha = 0.05;
        for (let i = 0; i < 800; i += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, 600);
            this.ctx.stroke();
        }
        for (let i = 0; i < 600; i += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i);
            this.ctx.lineTo(800, i);
            this.ctx.stroke();
        }
        this.ctx.globalAlpha = 1;

        let scrollOffset = Math.max(0, this.player.x - 200);

        this.level.draw(this.ctx, scrollOffset);

        this.ctx.save();
        this.ctx.translate(-scrollOffset, 0);
        this.player.draw(this.ctx);
        this.ctx.restore();

        document.getElementById('level').textContent = this.currentLevel;
    }

    nextLevel() {
        if (this.currentLevel < this.maxLevels) {
            this.currentLevel++;
            this.attempts = 0;
            document.getElementById('gameOverScreen').style.display = 'none';
            this.initializeGame();
        } else {
            alert('🏆 VÕITSID KÕIK 20 LEVELIT! 🏆\n\nOled päris liidu meister! 🎉');
            location.reload();
        }
    }

    restartLevel() {
        document.getElementById('gameOverScreen').style.display = 'none';
        this.initializeGame();
    }

    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

const game = new Game();
