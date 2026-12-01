window.UI = {
    init: function() {
        const navBtns = document.querySelectorAll('.nav-btn');
        const modules = document.querySelectorAll('.module-section');
        
        navBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetId = e.target.getAttribute('data-target');
                
                navBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                
                modules.forEach(m => {
                    if (m.id === targetId) {
                        m.classList.remove('hidden');
                        setTimeout(() => m.classList.add('active'), 10);
                    } else {
                        m.classList.remove('active');
                        m.classList.add('hidden');
                    }
                });
            });
        });
    }
};
