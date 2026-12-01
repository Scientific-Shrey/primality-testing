window.ModuleFermat = {
    init: function() {
        const btn = document.getElementById('fermat-btn');
        const maxInput = document.getElementById('fermat-max-n');
        const maxValSpan = document.getElementById('fermat-max-n-val');
        
        maxInput.addEventListener('input', (e) => {
            maxValSpan.textContent = e.target.value;
        });

        btn.addEventListener('click', () => {
            if (this.tooltip) this.tooltip.style.display = 'none';
            this.generateMap(parseInt(maxInput.value, 10));
        });
        
        setTimeout(() => this.generateMap(600), 200);

        window.addEventListener('resize', this.debounce(() => {
            if (document.getElementById('module-fermat').classList.contains('active')) {
                if (this.tooltip) this.tooltip.style.display = 'none';
                this.generateMap(parseInt(maxInput.value, 10));
            }
        }, 200));
        
        this.setupTooltip();
    },

    debounce: function(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    },
    
    setupTooltip: function() {
        const container = document.getElementById('canvas-container-fermat');
        const canvas = document.getElementById('fermat-canvas');
        
        this.tooltip = document.createElement('div');
        this.tooltip.className = 'fermat-tooltip';
        Object.assign(this.tooltip.style, {
            position: 'absolute',
            display: 'none',
            background: 'rgba(10, 10, 15, 0.95)',
            border: '1px solid var(--accent-blue)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
            padding: '1rem',
            borderRadius: '8px',
            pointerEvents: 'none',
            color: '#fff',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.9rem',
            zIndex: 10,
            lineHeight: '1.4'
        });
        container.appendChild(this.tooltip);
        
        canvas.addEventListener('mousemove', (e) => {
            if (!this.points) return;
            const rect = canvas.getBoundingClientRect();
            // Use logical CSS coords directly because mapX and mapY compute logical coords
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            let hovered = null;
            let minDist = 8; // Snap distance in logical pixels
            
            for (let p of this.points) {
                let dist = Math.hypot(p.x - mouseX, p.y - mouseY);
                if (dist < minDist) {
                    hovered = p;
                    minDist = dist;
                }
            }
            
            if (hovered) {
                const stats = this.nStats[hovered.n];
                this.tooltip.style.display = 'block';
                
                let tX = e.clientX - rect.left + 15;
                let tY = e.clientY - rect.top + 15;
                if (tX > rect.width - 250) tX -= 260; 
                if (tY > rect.height - 100) tY -= 110; 

                this.tooltip.style.left = tX + 'px';
                this.tooltip.style.top = tY + 'px';
                
                let carmichaelBadge = hovered.isCarmichael ? `<span style="color:#f59e0b; font-weight:bold; font-size: 0.8rem; border:1px solid #f59e0b; padding:2px 4px; border-radius:4px; margin-left:8px;">Carmichael Number</span>` : '';
                
                this.tooltip.innerHTML = `
                    <div style="margin-bottom:8px; display:flex; align-items:center;">
                        <strong style="color:var(--text-primary); font-size:1.1rem;">n = ${hovered.n}</strong>
                        ${carmichaelBadge}
                    </div>
                    <div style="color:var(--text-secondary); margin-bottom:4px;">
                        Liar Base: <strong style="color:var(--accent-blue)">a = ${hovered.a}</strong>
                    </div>
                    <div style="color:var(--text-secondary); border-top:1px solid var(--glass-border); padding-top:6px; margin-top:6px;">
                        Liar Density: <strong style="color:#fff">${stats.count} / ${stats.total}</strong><br>
                        Fraction: <strong style="color:var(--accent-purple)">${stats.ratio}</strong>
                    </div>
                `;
            } else {
                this.tooltip.style.display = 'none';
            }
        });
        
        canvas.addEventListener('mouseleave', () => {
            this.tooltip.style.display = 'none';
        });
    },

    generateMap: function(maxN) {
        const canvas = document.getElementById('fermat-canvas');
        const ctx = canvas.getContext('2d');
        const container = document.getElementById('canvas-container-fermat');
        
        const rect = container.getBoundingClientRect();
        canvas.width = rect.width * 2;
        canvas.height = rect.height * 2;
        ctx.scale(2, 2);
        
        const width = rect.width;
        const height = rect.height;
        
        ctx.clearRect(0, 0, width, height);

        this.points = [];
        this.nStats = {};

        const mapX = (n) => ((n - 4) / Math.max(1, (maxN - 4))) * (width - 70) + 50;
        const mapY = (a) => height - 40 - ((a - 2) / Math.max(1, (maxN - 2))) * (height - 70);

        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.font = '12px Roboto Mono';
        ctx.fillText("Test Base (a)", 10, 20);
        ctx.fillText("Composite Number (n)", width - 180, height - 5);

        // Draw Axes Lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        
        // Y-axis
        ctx.beginPath();
        ctx.moveTo(40, 20);
        ctx.lineTo(40, height - 40);
        ctx.stroke();

        // X-axis
        ctx.beginPath();
        ctx.moveTo(40, height - 40);
        ctx.lineTo(width - 10, height - 40);
        ctx.stroke();

        // Draw Ticks
        ctx.fillStyle = '#a0a0b0';
        ctx.font = '10px Roboto Mono';
        ctx.textAlign = 'center';
        for (let i = 0; i <= 8; i++) {
            let nTick = Math.floor(4 + i * (maxN - 4) / 8);
            let tx = mapX(nTick);
            ctx.fillText(nTick, tx, height - 25);
            ctx.beginPath();
            ctx.moveTo(tx, height - 40);
            ctx.lineTo(tx, height - 36);
            ctx.stroke();
        }

        ctx.textAlign = 'right';
        for (let i = 0; i <= 8; i++) {
            let aTick = Math.floor(2 + i * (maxN - 2) / 8);
            let ty = mapY(aTick);
            ctx.fillText(aTick, 35, ty + 4);
            ctx.beginPath();
            ctx.moveTo(40, ty);
            ctx.lineTo(44, ty);
            ctx.stroke();
        }
        
        ctx.textAlign = 'left';

        const carmichaelColor = '#f59e0b';
        const math = window.MathUtils;

        for (let n = 4; n <= maxN; n++) {
            if (math.isPrimeBasic(n)) continue;
            
            const isCarmichael = math.carmichaelNumbers.has(n);
            const x = mapX(n);
            let liarCount = 0;
            let tempPoints = [];
            
            for (let a = 2; a < n; a++) {
                if (math.isFermatLiar(n, a)) {
                    liarCount++;
                    const y = mapY(a);
                    tempPoints.push({ n, a, x, y, r: isCarmichael ? 2.5 : 1.5, isCarmichael });
                }
            }

            if (tempPoints.length > 0) {
                this.nStats[n] = {
                    count: liarCount,
                    total: n - 2,
                    ratio: (liarCount / (n - 2)).toFixed(3)
                };

                if (isCarmichael) {
                    ctx.fillStyle = 'rgba(245, 158, 11, 0.1)';
                    ctx.fillRect(x - 3, 20, 6, height - 60);
                }
                
                ctx.fillStyle = isCarmichael ? carmichaelColor : 'rgba(59, 130, 246, 0.8)';
                for (let p of tempPoints) {
                    this.points.push(p);
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
    }
};
