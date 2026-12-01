window.ModuleMR = {
    init: function() {
        const btn = document.getElementById('mr-btn');
        btn.addEventListener('click', () => {
            const n = document.getElementById('mr-n').value;
            const a = document.getElementById('mr-a').value;
            this.deconstruct(BigInt(n), BigInt(a));
        });
    },

    deconstruct: function(n, a) {
        const math = window.MathUtils;
        const sdEl = document.getElementById('mr-s-d-values');
        const seqEl = document.getElementById('mr-sequence');
        seqEl.innerHTML = ''; 

        if (n <= 2n || n % 2n === 0n) {
            sdEl.innerHTML = `<span style="color:var(--accent-danger)">Please enter an odd composite > 2</span>`;
            return;
        }
        if (a <= 1n || a >= n) {
            sdEl.innerHTML = `<span style="color:var(--accent-danger)">Base must be between 2 and n-1</span>`;
            return;
        }

        const {s, d} = math.getDecomposition(n);
        sdEl.innerHTML = `s = <span style="color:var(--accent-blue)">${s.toString()}</span>, d = <span style="color:var(--accent-purple)">${d.toString()}</span>`;

        let x = math.modPow(a, d, n);
        
        const createStep = (mathExp, resultStr, extraClass, labelStr, delay) => {
            setTimeout(() => {
                const div = document.createElement('div');
                div.className = `seq-step ${extraClass}`;
                let labelHtml = labelStr ? `<span class="step-label">${labelStr}</span>` : '';
                div.innerHTML = `<span class="step-math">${mathExp} &equiv; <strong>${resultStr}</strong> (mod ${n})</span>` + labelHtml;
                seqEl.appendChild(div);
                seqEl.scrollTop = seqEl.scrollHeight;
            }, delay);
        };

        if (x === 1n || x === n - 1n) {
            let label = x === 1n ? "Passed MR: Base d is 1" : "Passed MR: Strong Liar (-1)";
            createStep(`a<sup>d</sup>`, x.toString(), 'strong-liar', label, 100);
            return;
        }

        createStep(`a<sup>d</sup>`, x.toString(), 'calc-step', '', 100);

        let delayCounter = 400;

        for (let r = 1n; r < s; r++) {
            let prevX = x;
            x = (x * x) % n;
            let exponent = `a<sup>2<sup>${r}</sup>&times;d</sup>`;
            
            if (x === n - 1n) {
                createStep(exponent, x.toString(), 'strong-liar', 'Passed MR: Strong Liar (-1)', delayCounter);
                return;
            }
            if (x === 1n) {
                createStep(exponent, '1', 'root-found', `Non-Trivial &radic;1 (${prevX}) found! Composite!`, delayCounter);
                return;
            }
            createStep(exponent, x.toString(), 'calc-step', '', delayCounter);
            delayCounter += 300; // Animation pacing
        }
        
        setTimeout(() => {
            const endMessage = document.createElement('div');
            endMessage.className = 'seq-step root-found';
            endMessage.innerHTML = 'Fails test at end: n is definitively Composite';
            seqEl.appendChild(endMessage);
            seqEl.scrollTop = seqEl.scrollHeight;
        }, delayCounter);
    }
};
