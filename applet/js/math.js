window.MathUtils = {
    // Modular exponentiation using BigInt natively
    // Handles large powers safely
    modPow: function(base, exponent, modulus) {
        if (modulus === 1n) return 0n;
        let b = BigInt(base) % BigInt(modulus);
        let e = BigInt(exponent);
        let m = BigInt(modulus);
        let r = 1n;
        while (e > 0n) {
            if (e % 2n === 1n) {
                r = (r * b) % m;
            }
            b = (b * b) % m;
            e /= 2n;
        }
        return r;
    },

    // Is a^(n-1) = 1 mod n? True if n is composite and passes, or n is prime.
    isFermatLiar: function(n, a) {
        let nBig = BigInt(n);
        let aBig = BigInt(a);
        return this.modPow(aBig, nBig - 1n, nBig) === 1n;
    },

    // Get n - 1 = 2^s * d
    getDecomposition: function(n) {
        let nBig = BigInt(n);
        let d = nBig - 1n;
        let s = 0n;
        while (d % 2n === 0n && d > 0n) {
            d /= 2n;
            s += 1n;
        }
        return { s, d };
    },

    // Some precomputed Carmichael numbers for easy density checks graphically
    carmichaelNumbers: new Set([
        561, 1105, 1729, 2465, 2821, 6601, 8911, 10585, 15841, 29341, 41041, 46657, 52633, 62745, 63973, 75361, 101101, 115921, 126217, 162401
    ]),
    
    // Check if simple primality
    isPrimeBasic: function(n) {
        if (n <= 1) return false;
        if (n <= 3) return true;
        if (n % 2 === 0 || n % 3 === 0) return false;
        for (let i = 5; i * i <= n; i += 6) {
            if (n % i === 0 || n % (i + 2) === 0) return false;
        }
        return true;
    }
};
